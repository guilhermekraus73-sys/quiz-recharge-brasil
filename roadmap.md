# Versão brasileira
- [x] Criar funil separado em /br com quiz, identificação e recargas em português.
- [x] Traduzir imagens com textos sem substituir as imagens atuais.
- [x] Manter CP e bônus e aplicar preços R$ 29,90 / 49,90 / 69,90 / 89,90.
- [x] Criar checkout Pix nativo Freepay com pedidos privados e confirmação segura.
- [x] Verificar funil brasileiro e preservar os links do funil original.
- [x] Gerar uma cobrança Pix de teste autorizada de R$ 29,90 sem efetuar pagamento.

Verificado: quiz completo, quatro preços e checkouts, imagens, telas desktop/celular, CPF inválido, geração de QR Code e consulta PENDING na Freepay. Pagamento efetivo e entrega de CP não foram executados.
# Cakto Pix
- [x] Gerar Pix da Cakto dentro do checkout BR, com confirmação pela própria Cakto.
- [x] Preencher os IDs das 4 ofertas da Cakto.
- [x] Diagnosticar e corrigir "O pagamento Pix está temporariamente indisponível" no ambiente acessado pelo usuário.

Verificado em 07/12/2026 no domínio publicado: a Cakto respondia 429 ao renovar o token em instâncias separadas; o token válido agora é compartilhado em tabela privada e o QR Code de R$ 29,90 foi gerado com status PENDING. Nenhum Pix foi pago.
# Recarga igual ao rechargegamer.online
- [x] Banner rotativo, faixa do jogo e 6 pacotes em /recharge e /br/recarga (BR em português).
- [x] Ofertas Cakto de R$ 109,90 (Lendário) e R$ 129,90 (Supremo) criadas e ligadas ao checkout BR.
- [x] Ligar os pacotes de US$ 29,90 e US$ 35,00 do /recharge ao checkout em dólar da Cakto.
# Método COD
- [x] Página do Método COD em `/` com 3 planos; quiz em espanhol movido para `/es`.
# UTMify
- [x] Enviar vendas confirmadas do Pix e cartão BR com as UTMs originais, sem duplicar notificações.
- [x] Importar 4 vendas Cakto pagas em 08/12/2026 (R$ 159,60); a UTMify aceitou todas com as UTMs.
- [x] Enviar 1 Pix Mercado Pago de R$ 29,90 pago em 08/12/2026; a UTMify aceitou com as UTMs.
- [ ] Conferir a exibição das 5 vendas (R$ 189,50) no painel da UTMify (depende do acesso do usuário).
# Pix pelo Mercado Pago
- [x] Gerar o Pix do checkout BR pelo Mercado Pago, com confirmação por aviso e por consulta.
- [x] Pagamento real de R$ 29,90 confirmado no Mercado Pago e enviado à UTMify.
# Pix pela Freepay (API direta)
- [x] Chaves da Freepay salvas e aceitas pela Freepay (conta ACTIVE).
- [x] Pix do checkout BR gerado e confirmado pela API da Freepay; cartão na Cakto e avisos à UTMify mantidos.
- [x] Botões de /br/recarga de volta ao checkout do site.
- [x] Freepay retirada em 29/12/2026 a pedido do usuário (código e aviso; as chaves salvas ficaram guardadas, sem uso).
# Pix pela Wiinpay
- [x] Pix do checkout BR gerado e confirmado pela Wiinpay (chave aceita); Pix antigos da Freepay seguem sendo confirmados.
- [ ] Gerar um Pix real pela Wiinpay para conferir QR Code, aviso de pago e nome do comprador na UTMify (depende do usuário).
- [x] Nome do produto na Wiinpay: “Acesso Cod”.
