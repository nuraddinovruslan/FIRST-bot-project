import { Module } from '@nestjs/common';
import { TelegrafModule, TelegrafModuleOptions } from 'nestjs-telegraf';
import { BotService } from './bot.service';
import { MongooseModule } from '@nestjs/mongoose';
import { QuizService } from './quiz.service';
import { QuizSession, QuizSessionSchema } from './schema/quiz-session.schema';
import { User, UserSchema } from './schema/bot.schema';
import { session } from 'telegraf';

@Module({
  imports: [
    TelegrafModule.forRootAsync({
      useFactory: (): TelegrafModuleOptions => ({
        token: process.env.BOT_TOKEN as string,
        middlewares: [session()], 
      }),
    }),
    MongooseModule.forFeature([
      { name: User.name, schema: UserSchema },
      { name: QuizSession.name, schema: QuizSessionSchema },
    ]),
  ],
  providers: [BotService, QuizService],
})
export class BotModule {}