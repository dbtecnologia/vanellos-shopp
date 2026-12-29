# Vanello's Shopp

Site e painel administrativo da Vanello's Shopp.

## Links

- Loja: https://vanellos-shopp.vercel.app/
- Painel: https://vanellos-shopp.vercel.app/admin.html
- GitHub: https://github.com/dbtecnologia/vanellos-shopp

## Estado atual

O front-end, catálogo, carrinho, checkout demonstrativo, cadastro de clientes, LGPD e painel visual estão publicados. Enquanto o projeto Supabase não estiver disponível, os dados de demonstração permanecem no navegador via `localStorage`.

## Próxima ativação de produção

1. Liberar um projeto Supabase ativo.
2. Executar `supabase/schema.sql`.
3. Configurar `SUPABASE_URL` e `SUPABASE_PUBLISHABLE_KEY` na Vercel.
4. Conectar autenticação do painel, pedidos, estoque e Storage de imagens.
5. Adicionar as credenciais do gateway de pagamento e do serviço de frete.

Nunca publique uma chave `service_role` no navegador.

