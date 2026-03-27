import { Module, Global } from '@nestjs/common';
import { MongoClient, Db } from 'mongodb';

@Global()
@Module({
  providers: [
    {
      provide: 'MONGO_CLIENT',
      useFactory: async (): Promise<MongoClient> => {
        const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017/prismicx_workflow_demo';
        const client = new MongoClient(uri);
        await client.connect();
        return client;
      },
    },
    {
      provide: 'MONGO_DB',
      useFactory: (client: MongoClient): Db => {
        const dbName = process.env.MONGODB_DB || 'prismicx_workflow_demo';
        return client.db(dbName);
      },
      inject: ['MONGO_CLIENT'],
    },
  ],
  exports: ['MONGO_CLIENT', 'MONGO_DB'],
})
export class MongodbModule {}
