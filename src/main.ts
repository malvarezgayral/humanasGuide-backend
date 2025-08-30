/* eslint-disable prettier/prettier */
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { DataLoaderHelper } from './utils/DataLoaderHelper';

async function main() {
  const app = await NestFactory.create(AppModule);
  app.enableCors({
    origin: '*', // Allow all origins
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE', // Allow specific HTTP methods
    allowedHeaders: 'Content-Type, Authorization', // Allow specific headers
  });
  const helper = app.get(DataLoaderHelper);
  if (await helper.areTablesEmpty()) {
  console.log('Cargando datos iniciales desde CSV');
  await helper.loadCarreras();
  await helper.loadMaterias();
  await helper.loadArchivos();
  } else console.log('Las tablas ya tienen datos, no se cargan los CSV');
  console.log('Servidor iniciado en el puerto', process.env.PORT ?? 8001);

  await app.listen(process.env.PORT ?? 8001);
}
main();
