import { Router, Request, Response } from 'express';
import prisma from '../prisma';

const router = Router();

// ============= POST /plataformas =============
// Cadastrar uma nova plataforma
router.post('/', async (req: Request, res: Response) => {
  try {
    const { nome } = req.body;

    if (!nome || typeof nome !== 'string' || nome.trim() === '') {
      return res.status(400).json({ error: 'Campo "nome" é obrigatório e deve ser uma string não vazia' });
    }

    const plataforma = await prisma.plataforma.create({
      data: {
        nome: nome.trim(),
      },
    });

    res.status(201).json(plataforma);
  } catch (error) {
    console.error('Erro ao criar plataforma:', error);
    res.status(500).json({ error: 'Erro ao criar plataforma' });
  }
});

// ============= GET /plataformas =============
// Listar todas as plataformas
router.get('/', async (req: Request, res: Response) => {
  try {
    const plataformas = await prisma.plataforma.findMany();

    res.json(plataformas);
  } catch (error) {
    console.error('Erro ao listar plataformas:', error);
    res.status(500).json({ error: 'Erro ao listar plataformas' });
  }
});

// ============= DELETE /plataformas/:id =============
// Deletar uma plataforma
router.delete('/:id', async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);
    if (isNaN(id)) {
      return res.status(400).json({ error: 'ID inválido' });
    }

    // Verifica se a plataforma existe e se possui jogos vinculados
    const plataformaExiste = await prisma.plataforma.findUnique({
      where: { id },
      include: {
        _count: { select: { jogos: true } }
      }
    });

    if (!plataformaExiste) {
      return res.status(404).json({ error: 'Plataforma não encontrada' });
    }

    if (plataformaExiste._count.jogos > 0) {
      return res.status(400).json({ error: 'Não é possível excluir esta plataforma, pois existem jogos vinculados a ela.' });
    }

    await prisma.plataforma.delete({ where: { id } });
    res.json({ message: 'Plataforma deletada com sucesso' });
  } catch (error) {
    console.error('Erro ao deletar plataforma:', error);
    res.status(500).json({ error: 'Erro ao deletar plataforma' });
  }
});

export default router;
