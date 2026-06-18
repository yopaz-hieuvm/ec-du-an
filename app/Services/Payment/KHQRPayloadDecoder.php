<?php

namespace App\Services\Payment;

use RuntimeException;

class KHQRPayloadDecoder
{
    public function decrypt($dataEncrypted, $privateKey, $isFile)
    {
        $key = $this->loadPrivateKey($privateKey, $isFile);
        $details = openssl_pkey_get_details($key);
        if ($details === false || ! isset($details['bits'])) {
            throw new RuntimeException('Unable to read key details');
        }

        $dataEncrypted = str_replace(["\r", "\n"], '', $dataEncrypted);

        $dwKeySize = (int) $details['bits'];
        $blockSize = (int) ($dwKeySize / 8);
        $base64BlockSize = ($blockSize % 3 !== 0)
            ? (int) (intdiv($blockSize, 3) * 4 + 4)
            : (int) (intdiv($blockSize, 3) * 4);

        $iterations = (int) (strlen($dataEncrypted) / $base64BlockSize);
        $output = '';

        for ($i = 0; $i < $iterations; $i++) {
            $chunk = substr($dataEncrypted, $base64BlockSize * $i, $base64BlockSize);
            $decoded = base64_decode($chunk, true);
            if ($decoded === false) {
                throw new RuntimeException('Invalid base64 data');
            }

            $decoded = $this->reverseBytes($decoded);
            $decrypted = '';
            $ok = openssl_private_decrypt($decoded, $decrypted, $key, OPENSSL_PKCS1_PADDING);
            if (! $ok) {
                throw new RuntimeException('Decrypt failed');
            }

            $output .= $decrypted;
        }

        return trim($output);
    }

    private function loadPrivateKey(string $privateKey, bool $isFile): \OpenSSLAsymmetricKey
    {
        $pem = $isFile ? file_get_contents($privateKey) : $privateKey;
        if ($pem === false) {
            throw new RuntimeException('Unable to read private key');
        }

        $key = openssl_pkey_get_private($pem);
        if ($key === false) {
            throw new RuntimeException('Invalid private key');
        }

        return $key;
    }

    private function reverseBytes(string $data): string
    {
        return strrev($data);
    }
}
