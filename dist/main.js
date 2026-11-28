import { NestFactory } from "@nestjs/core";
import { ValidationPipe } from "@nestjs/common";
import helmet from "helmet";
import { SwaggerModule, DocumentBuilder } from "@nestjs/swagger";
import { AppModule } from "./app.module.js";
async function bootstrap() {
    const app = await NestFactory.create(AppModule);
    app.use(helmet({ contentSecurityPolicy: false }));
    app.enableShutdownHooks();
    app.enableCors({ origin: process.env.FRONTEND_URL || "http://localhost:3000", credentials: true });
    app.useGlobalPipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }));
    const config = new DocumentBuilder().setTitle("Yuki API").setVersion("1.0").addBearerAuth().build();
    const document = SwaggerModule.createDocument(app, config);
    SwaggerModule.setup("docs", app, document);
    const port = process.env.PORT || 3001;
    await app.listen(port);
}
void bootstrap();
//# sourceMappingURL=main.js.map