import express, { Request, Response, NextFunction } from 'express';
import generosRouter from './routes/generos';
import plataformasRouter from './routes/plataformas';
import jogosRouter from './routes/jogos';
import prisma from './prisma';

const app = express();
const PORT = 3000;

// Middleware
app.use(express.json());

// Tratamento de erros global
app.use((err: any, req: Request, res: Response, next: NextFunction) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Internal Server Error' });
});

// ============= Rotas =============
app.use('/generos', generosRouter);
app.use('/plataformas', plataformasRouter);
app.use('/jogos', jogosRouter);

// ============= Health Check =============
app.get('/health', (req: Request, res: Response) => {
  res.json({ status: 'OK' });
});

// ============= Iniciar servidor =============
const server = app.listen(PORT, () => {
  console.log(` Servidor rodando em http://localhost:${PORT}`);
  console.log(` API de Gerenciamento de Jogos Digitais`);
});

// Tratamento de shutdown gracioso
process.on('SIGTERM', async () => {
  console.log('SIGTERM recebido. Encerrando servidor...');
  server.close(async () => {
    await prisma.$disconnect();
    process.exit(0);
  });
});

process.on('SIGINT', async () => {
  console.log('\nSIGINT recebido. Encerrando servidor...');
  server.close(async () => {
    await prisma.$disconnect();
    process.exit(0);
  });
});

export default app;
