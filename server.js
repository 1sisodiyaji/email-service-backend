require('dotenv').config();
const express = require('express');
const app = express();
const emailRoutes = require('./routes/email.routes');
const connectDB = require('./config/db');
const os = require('os');
const cors = require('cors');
const cluster = require('cluster');
const logger = require('./config/logger');
const { DATA } = require('./config/constant');

if (!cluster.isPrimary) {
  const numCPUs = os.cpus().length;

  for (let i = 0; i < numCPUs; i++) {
    cluster.fork();
  }
  cluster.on('online', (worker) => {
    logger.warn(`Total Active Workers: ${numCPUs} Worker ID: ${worker.id}, PID: ${worker.process.pid}`);
  });

  cluster.on('exit', async (worker, code, signal) => {
    if (signal) {
      logger.warn(`Worker ${worker.process.pid} was killed by signal: ${signal}`);
    } else if (code !== 0) {
      logger.error(`Worker ${worker.process.pid} exited with error code: ${code}`);
    } else {
      logger.info(`Worker ${worker.process.pid} exited normally`);
    }
    cluster.fork();
  });

  process.on('SIGTERM', async () => {
    logger.info('Primary process received SIGTERM, shutting down...');
    process.exit(0);
  });
} else {
  app.set('trust proxy', 1);
  app.use((req, res, next) => {
    const clientIp = req.headers['x-forwarded-for'] || req.socket.remoteAddress;
    const method = req.method;
    const path = req.originalUrl;
    const userAgent = req.headers['user-agent'] || 'Unknown User-Agent';
    logger.info(`Request Details: IP - ${clientIp}, Method - ${method}, Path - ${path}, User-Agent - ${userAgent}`);
    next();
  });
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));
  connectDB();
  app.use(
    cors({
      origin: function (origin, callback) {
        if (!origin || DATA.allowedOrigins.includes(origin)) {
          callback(null, true);
        } else {
          logger.error('Not allowed by CORS');
          callback(new Error('Not allowed by CORS'));
        }
      },
      credentials: true,
      methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization'],
    })
  );
  app.use('/email', emailRoutes);
  app.get('/ping', (req, res) => {
    res.send(`Email Microservice is running on Port ${process.env.PORT || 8080}`);
  });
  app.listen(process.env.PORT || 8081, () => {
    logger.info(`Email Microservice is running 🚀 on Port http://localhost:${process.env.PORT || 8080}`);
  });
  process.on('uncaughtException', (err) => {
    logger.error(`Uncaught exception: ${err.message}`);
  });
  process.on('unhandledRejection', (reason) => {
    logger.error(`Unhandled rejection: ${reason}`);
  });
}
