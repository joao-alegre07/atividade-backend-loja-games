import { Router, Request, Response } from 'express';
import prisma from '../prisma';

const router = Router();

// ============= POST /jogos =============
// Cadastrar um novo jogo
router.post('/', async (req: Request, res: Response) => {
  try {
    const { titulo, idGenero } = req.body;

    if (!titulo || typeof titulo !== 'string' || titulo.trim() === '') {
      return res.status(400).json({ error: 'Campo "titulo" é obrigatório e deve ser uma string não vazia' });
    }

    if (!idGenero || typeof idGenero !== 'number') {
      return res.status(400).json({ error: 'Campo "idGenero" é obrigatório e deve ser um número' });
    }

    // Verificar se o gênero existe
    const generoExiste = await prisma.genero.findUnique({
      where: { id: idGenero },
    });

    if (!generoExiste) {
      return res.status(404).json({ error: 'Gênero não encontrado' });
    }

    const jogo = await prisma.jogo.create({
      data: {
        titulo: titulo.trim(),
        idGenero,
      },
      include: {
        genero: true,
        plataformas: true,
      },
    });

    res.status(201).json(jogo);
  } catch (error) {
    console.error('Erro ao criar jogo:', error);
    res.status(500).json({ error: 'Erro ao criar jogo' });
  }
});

// ============= GET /jogos =============
// Listar todos os jogos com gênero e plataformas
router.get('/', async (req: Request, res: Response) => {
  try {
    const jogos = await prisma.jogo.findMany({
      include: {
        genero: true,
        plataformas: {
          include: {
            plataforma: true,
          },
        },
      },
    });

    // Transformar os dados para o formato esperado
    const jogosFormatados = jogos.map((jogo) => ({
      id: jogo.id,
      titulo: jogo.titulo,
      idGenero: jogo.idGenero,
      nomeGenero: jogo.genero.nome,
      plataformas: jogo.plataformas.map((jp) => ({
        id: jp.plataforma.id,
        nome: jp.plataforma.nome,
      })),
    }));

    res.json(jogosFormatados);
  } catch (error) {
    console.error('Erro ao listar jogos:', error);
    res.status(500).json({ error: 'Erro ao listar jogos' });
  }
});

// ============= POST /jogos/:idJogo/plataformas =============
// Relacionar um jogo a uma plataforma
router.post('/:idJogo/plataformas', async (req: Request, res: Response) => {
  try {
    const { idJogo } = req.params;
    const { idPlataforma } = req.body;

    const idJogoNum = parseInt(idJogo as string, 10);
    if (isNaN(idJogoNum)) {
      return res.status(400).json({ error: 'ID do jogo inválido' });
    }

    if (!idPlataforma || typeof idPlataforma !== 'number') {
      return res.status(400).json({ error: 'Campo "idPlataforma" é obrigatório e deve ser um número' });
    }

    // Verificar se o jogo existe
    const jogoExiste = await prisma.jogo.findUnique({
      where: { id: idJogoNum },
    });

    if (!jogoExiste) {
      return res.status(404).json({ error: 'Jogo não encontrado' });
    }

    // Verificar se a plataforma existe
    const plataformaExiste = await prisma.plataforma.findUnique({
      where: { id: idPlataforma },
    });

    if (!plataformaExiste) {
      return res.status(404).json({ error: 'Plataforma não encontrada' });
    }

    // Verificar se o relacionamento já existe
    const relacionamentoExiste = await prisma.jogoPlataforma.findFirst({
      where: {
        idJogo: idJogoNum,
        idPlataforma,
      },
    });

    if (relacionamentoExiste) {
      return res.status(400).json({ error: 'Este jogo já está relacionado com essa plataforma' });
    }

    const jogoPlataforma = await prisma.jogoPlataforma.create({
      data: {
        idJogo: idJogoNum,
        idPlataforma,
      },
    });

    res.status(201).json(jogoPlataforma);
  } catch (error) {
    console.error('Erro ao relacionar jogo com plataforma:', error);
    res.status(500).json({ error: 'Erro ao relacionar jogo com plataforma' });
  }
});

// ============= DELETE /jogos/:id =============
// Deletar um jogo
router.delete('/:id', async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);
    if (isNaN(id)) {
      return res.status(400).json({ error: 'ID inválido' });
    }

    // Verifica se o jogo existe
    const jogoExiste = await prisma.jogo.findUnique({
      where: { id },
    });

    if (!jogoExiste) {
      return res.status(404).json({ error: 'Jogo não encontrado' });
    }

    // Deletar os relacionamentos em jogoPlataforma primeiro
    await prisma.jogoPlataforma.deleteMany({ where: { idJogo: id } });

    // Deletar o jogo principal
    await prisma.jogo.delete({ where: { id } });
    res.json({ message: 'Jogo deletado com sucesso' });
  } catch (error) {
    console.error('Erro ao deletar jogo:', error);
    res.status(500).json({ error: 'Erro ao deletar jogo' });
  }
});

export default router;
