import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { User, UserDocument } from './schema/bot.schema';
import { QuizSession, QuizSessionDocument } from './schema/quiz-session.schema';

@Injectable()
export class QuizService {
  constructor(
    @InjectModel(User.name) private userModel: Model<UserDocument>,
    @InjectModel(QuizSession.name) private sessionModel: Model<QuizSessionDocument>,
  ) {}

  async startQuiz(telegramUser: any) {
    let user = await this.userModel.findOne({ telegramId: telegramUser.id });
    if (!user) {
      user = new this.userModel({
        telegramId: telegramUser.id,
        username: telegramUser.username,
      });
      await user.save();
    }

    const questionObj = this.generateQuestion();
    // Yangi test sessiyasini yaratish
    const session = new this.sessionModel({
      user: user._id,
      questionCount: 0,
      correctCount: 0,
      isActive: true,
      currentAnswer: questionObj.answer,
    });

    await session.save();
    return { sessionId: session._id.toString(), question: questionObj.text };
  }

  async checkAnswer(sessionId: string, answer: number) {
    const session = await this.sessionModel.findById(sessionId).populate('user');
    
    if (!session || !session.isActive) {
      throw new Error('Test sessiyasi topilmadi yoki yakunlangan');
    }

    const isCorrect = answer === session.currentAnswer;
    if (isCorrect) {
      session.correctCount++;
    }
    
    session.questionCount++;

    let next = { 
      finished: false, 
      question: '', 
      correct: session.correctCount 
    };

    if (session.questionCount >= 10) {
      session.isActive = false;
      next.finished = true;
    } else {
      const nextQuestion = this.generateQuestion();
      session.currentAnswer = nextQuestion.answer;
      next.question = nextQuestion.text;
    }

    await session.save();
    return { isCorrect, next };
  }

  private generateQuestion() {
    const a = Math.floor(Math.random() * 10) + 1;
    const b = Math.floor(Math.random() * 10) + 1;
    const opIndex = Math.floor(Math.random() * 2);
    const ops = ['+', '-'];
    const op = ops[opIndex];
    const answer = op === '+' ? a + b : a - b;
    return { text: `${a} ${op} ${b} = ?`, answer };
  }
}