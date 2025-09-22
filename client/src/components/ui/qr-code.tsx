interface QRCodeProps {
  value: string;
  size?: number;
  className?: string;
}

export function QRCode({ value, size = 128, className = "" }: QRCodeProps) {
  return (
    <div 
      className={`qr-code rounded-lg border border-border ${className}`}
      style={{ width: size, height: size }}
      title={`QR Code: ${value}`}
      data-testid="qr-code"
    >
      <div className="w-full h-full flex items-center justify-center text-xs text-muted-foreground">
        QR: {value.substring(0, 10)}...
      </div>
    </div>
  );
}
