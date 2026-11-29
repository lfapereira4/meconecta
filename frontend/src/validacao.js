import { z } from 'zod';

// Regras de validação dos formulários (mensagens em português)

const email = z
  .string()
  .trim()
  .min(1, 'Informe seu e-mail.')
  .email('Digite um e-mail válido, como nome@exemplo.com.');

export const loginSchema = z.object({
  email,
  senha: z.string().min(1, 'Informe sua senha.'),
});

export const cadastroSchema = z
  .object({
    nome: z
      .string()
      .trim()
      .min(3, 'Informe seu nome completo.')
      .max(120, 'O nome deve ter no máximo 120 caracteres.'),
    email,
    senha: z
      .string()
      .min(8, 'A senha deve ter pelo menos 8 caracteres.')
      .max(72, 'A senha deve ter no máximo 72 caracteres.'),
    confirmacao: z.string().min(1, 'Confirme a senha.'),
  })
  .refine((dados) => dados.senha === dados.confirmacao, {
    path: ['confirmacao'],
    message: 'A confirmação da senha não confere.',
  });

export const solicitacaoSchema = z.object({
  descricaoProblema: z
    .string()
    .trim()
    .min(10, 'Descreva o problema com pelo menos 10 caracteres.')
    .max(2000, 'A descrição deve ter no máximo 2000 caracteres.'),
  tipoAtendimento: z.enum(['REMOTO', 'PRESENCIAL']),
});

export const conclusaoSchema = z.object({
  observacoes: z.string().trim().max(500, 'As observações devem ter no máximo 500 caracteres.'),
});
