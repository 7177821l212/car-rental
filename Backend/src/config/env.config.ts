import dotenv from 'dotenv';

dotenv.config();

export const config = {
  jwt: {
    secret: process.env.JWT_SECRET || 'your_super_secret_jwt_key_here_make_it_long_and_random',
    expiresIn: '24h',
    refreshExpiresIn: '7d'
  },
  email: {
    user: process.env.EMAIL_USER || 'your-email@gmail.com',
    pass: process.env.EMAIL_PASS || 'your-app-password'
  },
  recaptcha: {
    secretKey: process.env.RECAPTCHA_SECRET_KEY || '6LdFlYwrAAAAAFmjk5Ro6REEGC5zyT1IiFVHUA6M'
  },
  server: {
    port: process.env.PORT || 3000,
    nodeEnv: process.env.NODE_ENV || 'development'
  }
};
