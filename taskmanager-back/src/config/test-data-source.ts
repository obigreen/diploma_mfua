import { DataSource } from 'typeorm';

const testDataSource: DataSource = new DataSource({
  type: 'postgres',
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT) || 5432,
  username: process.env.DB_USER || 'test_user',
  password: process.env.DB_PASSWORD || 'test_password',
  database: process.env.DB_NAME || 'test_database',
  entities: [__dirname + '/../**/*.entity.{ts,js}'],
  synchronize: true,
  logging: false
});

export default testDataSource;
