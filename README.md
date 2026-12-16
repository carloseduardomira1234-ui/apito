# Apito – site de futebol

Site em Next.js que lê os jogos da tabela `matches` do Supabase (preenchida pelo workflow do n8n).

## 1. Permitir a leitura pública no Supabase
No SQL Editor do Supabase, corra:

    alter table matches enable row level security;
    create policy "Leitura publica de jogos" on matches for select using (true);

O n8n continua a poder escrever, porque usa a chave secret.

## 2. Testar no seu computador (opcional)
    npm install
    cp .env.example .env.local     (e cole a chave publishable)
    npm run dev                    (abre http://localhost:3000)

## 3. Pôr online (Vercel, gratuito)
1. Crie uma conta em vercel.com e um repositório no GitHub com esta pasta.
2. Na Vercel: Add New → Project → escolha o repositório.
3. Em Environment Variables, adicione SUPABASE_URL e SUPABASE_PUBLISHABLE_KEY.
4. Carregue em Deploy. A Vercel dá-lhe um endereço público.

Use sempre a chave PUBLISHABLE (sb_publishable_...) aqui, nunca a secret.
