// BarcodeDetector é nativo no Chrome/Edge do Android e do desktop; ainda não tem tipos no TypeScript.
export type Detector = { detect: (fonte: HTMLVideoElement) => Promise<{ rawValue: string }[]> };
type ClasseDetector = new (opcoes: { formats: string[] }) => Detector;
export const BarcodeDetectorNativo = (globalThis as unknown as { BarcodeDetector?: ClasseDetector }).BarcodeDetector;

/** true se o navegador consegue ler QR code pela câmera. */
export const leitorDisponivel = Boolean(BarcodeDetectorNativo && navigator.mediaDevices?.getUserMedia);

