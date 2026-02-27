import { Injectable } from '@nestjs/common';
import { Update, Start, On, Ctx } from 'nestjs-telegraf';
import { QuizService } from './quiz.service';
import { Context } from 'telegraf';

interface QuizSession extends Context {
    session: {
        sessionId?: string;
    };
}

@Update()
@Injectable()
export class BotService {
    constructor(private readonly quizService: QuizService) { }

    @Start()
    async start(@Ctx() ctx: QuizSession) {
        ctx.session = {};

        const result = await this.quizService.startQuiz(ctx.from);

        ctx.session.sessionId = result.sessionId;

        await ctx.reply('🎯 Matematik test boshlandi!');

        if (result.question) {
            await ctx.reply(result.question);
        }
    }

    @On('text')
    async handleMessage(@Ctx() ctx: QuizSession) {
        if (!ctx.session?.sessionId) {
            return ctx.reply('Test boshlash uchun /start bosing');
        }

        const text = ctx.message && 'text' in ctx.message ? ctx.message.text : '';
        const answer = Number(text);

        if (isNaN(answer)) {
            return ctx.reply('Faqat son kiriting');
        }

        try {
            const result = await this.quizService.checkAnswer(ctx.session.sessionId, answer);

            let message = "";
            if (result.isCorrect) {
                message = "**Togri!**\n";
            } else {
                message = "**Notogri!**\n";
            }
            message += `Natija: ${result.next.correct} ta to'g'ri\n`;

            await ctx.reply(message, { parse_mode: 'Markdown' });

            if (result.next.finished) {
                await ctx.reply(
                    `**Test tugadi!**\n\n` +
                    `Togri javoblar: ${result.next.correct}\n` +
                    `Notogri javoblar: ${10 - result.next.correct}\n\n` +
                    `Yana ishlash uchun /start bosing.`,
                    { parse_mode: 'Markdown' }
                );
                ctx.session = {};
                return;
            }

            if (result.next.question) {
                await ctx.reply(`Keyingi savol:\n${result.next.question}`);
            }
        } catch (error) {
            console.error('QuizService xatosi:', error);
            await ctx.reply('Xatolik yuz berdi. /start bosing.');
            ctx.session = {};
        }
    }
}