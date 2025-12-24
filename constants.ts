
import type { User, Lead, DailyChecklist, Role, Squad } from './types';
import { LeadStatus, InterestLevel, LeadSource } from './types';

export const mockUsers: User[] = [
  { id: 'user-1', name: 'Ana Silva', email: 'ana.silva@portal.com', role: 'Vendedor', squad: 'Squad 1' },
  { id: 'user-2', name: 'Bruno Costa', email: 'bruno.costa@portal.com', role: 'Vendedor', squad: 'Squad 1' },
  { id: 'user-3', name: 'Carla Dias', email: 'carla.dias@portal.com', role: 'Vendedor', squad: 'Squad 2' },
  { id: 'user-4', name: 'Daniel Alves', email: 'daniel.alves@portal.com', role: 'Vendedor', squad: 'Squad 2' },
  { id: 'user-5', name: 'Eduardo Lima', email: 'eduardo.lima@portal.com', role: 'Supervisor', squad: 'Squad 1' },
  { id: 'user-6', name: 'Fernanda Rocha', email: 'fernanda.rocha@portal.com', role: 'Supervisor', squad: 'Squad 2' },
  { id: 'user-7', name: 'Gustavo Borges', email: 'gustavo.borges@portal.com', role: 'Coordenador Geral' },
  { id: 'user-8', name: 'Abraão', email: 'abraaolportal@gmail.com', role: 'Coordenador Geral' },
];

const today = new Date();
const tomorrow = new Date();
tomorrow.setDate(today.getDate() + 1);
const yesterday = new Date();
yesterday.setDate(today.getDate() - 1);

const formatDate = (date: Date) => date.toISOString().split('T')[0];

export const leads: Lead[] = [
  { id: 'lead-1', name: 'Mariana Oliveira', phone: '(11) 98765-4321', source: LeadSource.MegaZap, squad: 'Squad 1', salespersonId: 'user-1', status: LeadStatus.FollowUp, interest: InterestLevel.Hot, product: 'Carreiras Policiais - Anual', value: 1299.90, notes: ['Contato inicial positivo.'], nextFollowUpDate: formatDate(today) },
  { id: 'lead-2', name: 'Ricardo Pereira', phone: '(21) 91234-5678', source: LeadSource.PaidTraffic, squad: 'Squad 1', salespersonId: 'user-1', status: LeadStatus.Interested, interest: InterestLevel.Warm, product: 'Tribunais - Básico', value: 799.00, notes: ['Pediu mais informações sobre o material.'], nextFollowUpDate: formatDate(tomorrow) },
  { id: 'lead-3', name: 'Sofia Andrade', phone: '(31) 95555-4444', source: LeadSource.Referral, squad: 'Squad 1', salespersonId: 'user-2', status: LeadStatus.ProposalSent, interest: InterestLevel.Hot, product: 'Carreiras Fiscais - Premium', value: 1997.00, notes: ['Analisando a proposta.'], nextFollowUpDate: formatDate(today) },
  { id: 'lead-4', name: 'Lucas Martins', phone: '(41) 93333-2222', source: LeadSource.Repurchase, squad: 'Squad 1', salespersonId: 'user-2', status: LeadStatus.ClosedWon, interest: InterestLevel.Hot, product: 'Saúde - Completo', value: 999.90, notes: ['Aluno antigo, renovou.'], nextFollowUpDate: formatDate(yesterday) },
  { id: 'lead-5', name: 'Beatriz Almeida', phone: '(51) 98888-7777', source: LeadSource.MegaZap, squad: 'Squad 2', salespersonId: 'user-3', status: LeadStatus.FollowUp, interest: InterestLevel.Warm, product: 'Magistratura - Extensivo', value: 2499.00, notes: ['Agendou follow-up.'], nextFollowUpDate: formatDate(today) },
  { id: 'lead-6', name: 'Thiago Barros', phone: '(61) 97777-6666', source: LeadSource.Automation, squad: 'Squad 2', salespersonId: 'user-3', status: LeadStatus.Contacted, interest: InterestLevel.Cold, product: 'INSS - Pós-edital', value: 499.00, notes: ['Ainda não respondeu.'], nextFollowUpDate: formatDate(tomorrow) },
  { id: 'lead-7', name: 'Juliana Ribeiro', phone: '(71) 96666-5555', source: LeadSource.PaidTraffic, squad: 'Squad 2', salespersonId: 'user-4', status: LeadStatus.New, interest: InterestLevel.Warm, product: 'Banco do Brasil - Intensivo', value: 650.00, notes: [], nextFollowUpDate: formatDate(today) },
  { id: 'lead-8', name: 'Felipe Nogueira', phone: '(81) 94444-3333', source: LeadSource.MegaZap, squad: 'Squad 2', salespersonId: 'user-4', status: LeadStatus.ClosedLost, interest: InterestLevel.Cold, product: 'Carreiras Policiais - Anual', value: 1299.90, notes: ['Achou o preço alto.'], nextFollowUpDate: formatDate(yesterday) },
];

export const dailyChecklists: DailyChecklist[] = [
  {
    date: formatDate(today),
    userId: 'user-1',
    items: [
      { id: 'cl-1-1', task: 'Fazer login no CRM', completed: true },
      { id: 'cl-1-2', task: 'Responder leads pendentes do MegaZap', completed: false },
      { id: 'cl-1-3', task: 'Realizar 5 contatos de outbound', completed: false },
      { id: 'cl-1-4', task: 'Atualizar status dos leads em follow-up', completed: false },
      { id: 'cl-1-5', task: 'Completar todos os follow-ups de hoje', completed: false },
    ]
  },
  {
    date: formatDate(today),
    userId: 'user-2',
    items: [
      { id: 'cl-2-1', task: 'Fazer login no CRM', completed: true },
      { id: 'cl-2-2', task: 'Organizar a caixa de entrada', completed: true },
      { id: 'cl-2-3', task: 'Enviar 3 propostas comerciais', completed: false },
      { id: 'cl-2-4', task: 'Registrar feedback de 2 clientes antigos', completed: false },
    ]
  },
   {
    date: formatDate(today),
    userId: 'user-3',
    items: [
      { id: 'cl-3-1', task: 'Fazer login no CRM', completed: false },
      { id: 'cl-3-2', task: 'Revisar metas da semana', completed: false },
      { id: 'cl-3-3', task: 'Completar todos os follow-ups de hoje', completed: false },
    ]
  },
   {
    date: formatDate(today),
    userId: 'user-4',
    items: [
      { id: 'cl-4-1', task: 'Fazer login no CRM', completed: true },
      { id: 'cl-4-2', task: 'Responder leads pendentes do MegaZap', completed: true },
      { id: 'cl-4-3', task: 'Realizar 5 contatos de outbound', completed: true },
      { id: 'cl-4-4', task: 'Atualizar status dos leads em follow-up', completed: true },
      { id: 'cl-4-5', task: 'Completar todos os follow-ups de hoje', completed: true },
    ]
  },
];

export const initialWhatsappTemplates: { [key in LeadStatus]?: string } = {
    [LeadStatus.New]: "Olá, {{nome_lead}}! Aqui é {{nome_vendedor}} do Portal Concursos. Recebi seu contato e vou te explicar como podemos te ajudar 😊",
    [LeadStatus.Contacted]: "Oi {{nome_lead}}, tudo bem? Estou passando para dar continuidade ao nosso atendimento sobre os concursos que você tem interesse.",
    [LeadStatus.Interested]: "{{nome_lead}}, fiquei feliz com seu interesse! Posso te explicar agora as melhores opções de preparação para o seu objetivo?",
    [LeadStatus.FollowUp]: "Oi {{nome_lead}}! Passando para retomar nossa conversa sobre sua preparação para concursos. Conseguiu analisar as informações que te enviei?",
    [LeadStatus.ProposalSent]: "{{nome_lead}}, já te enviei a proposta com todos os detalhes. Ficou alguma dúvida que eu possa te ajudar agora?",
    [LeadStatus.ClosedWon]: "Parabéns, {{nome_lead}}! 🎉 Seu acesso ao Portal Concursos já está garantido. Qualquer dúvida, estou por aqui!",
    [LeadStatus.ClosedLost]: "{{nome_lead}}, agradeço o contato. Se futuramente precisar de apoio na sua preparação para concursos, pode contar com a gente.",
};
