

export interface Item{
  name: string;
  description: string;
  img?: string;
  onGived?: Function;
  onUse?: Function;
  onDrop?: Function;
}