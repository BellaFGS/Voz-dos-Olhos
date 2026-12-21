/**
 * Contrato para o futuro mecanismo de rastreamento ocular.
 * A implementação atual é intencionalmente um adaptador vazio:
 * a interface pode ser construída e testada antes da integração da câmera.
 */
export interface GazePoint {
  x: number;
  y: number;
  confidence: number;
}

export interface GazeProvider {
  start(onPoint: (point: GazePoint) => void): Promise<void>;
  stop(): void;
}

export class UnavailableGazeProvider implements GazeProvider {
  async start(): Promise<void> {
    throw new Error('Rastreamento ocular ainda não configurado.');
  }

  stop(): void {
    // Nenhum recurso foi iniciado.
  }
}