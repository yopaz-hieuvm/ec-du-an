openssl pkey \
  -inform DER \
  -in QRPAYMENT.pri \
  -out private.pem
openssl pkey \
  -pubin \
  -inform DER \
  -in QRPAYMENT.pub \
  -out public.pem