// The receipt uses the same rows as the confirmation card. Its PDF uses only
// built-in fonts so the static checkout can produce the download offline.
export function downloadReceipt(rows: readonly { label: string; value: string }[]) {
  function pdfText(value: string) {
    return value.replace(/[^\x20-\x7e]/g, ' ').replace(/[()\\]/g, '\\$&')
  }
  const body = [
    'BT /F1 18 Tf 54 775 Td (DICICDI 2027) Tj',
    '0 -34 Td /F1 15 Tf (Sample receipt - Payment Successful!) Tj',
    '0 -36 Td /F1 12 Tf 24 TL',
    ...rows.map(({ label, value }) => '(' + pdfText(label + ': ' + value) + ') Tj T*'),
    'ET',
  ].join('\n')
  const objects = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>',
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',
    '<< /Length ' + body.length + ' >>\nstream\n' + body + '\nendstream',
  ]
  // All strings are ASCII, so character positions are also byte offsets.
  let pdf = '%PDF-1.4\n'
  const offsets = ['0000000000 65535 f ']
  objects.forEach((object, index) => {
    offsets.push(String(pdf.length).padStart(10, '0') + ' 00000 n ')
    pdf += (index + 1) + ' 0 obj\n' + object + '\nendobj\n'
  })
  const start = pdf.length
  pdf += 'xref\n0 ' + offsets.length + '\n' + offsets.join('\n') + '\n'
  pdf += 'trailer\n<< /Size ' + offsets.length + ' /Root 1 0 R >>\nstartxref\n' + start + '\n%%EOF\n'
  const url = URL.createObjectURL(new Blob([pdf], { type: 'application/pdf' }))
  const link = document.createElement('a')
  link.href = url
  link.download = 'DICICDI-2027-receipt.pdf'
  document.body.append(link)
  link.click()
  link.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 30_000)
}
