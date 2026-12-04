-- StockSave · segunda foto do produto, com foco na data de validade
-- Como executar: Supabase > SQL Editor > New query > colar este arquivo > Run.

-- A foto da frente continua em url_imagem e é a que o consumidor vê.
-- A foto da validade é opcional e serve para a leitura da IA e a conferência do responsável.
alter table public.reconhecimento_ia add column url_imagem_validade varchar(500);
