export enum ComponentType {
  CAPACITOR = 'capacitor',
  INDUCTOR = 'inductor',
  RESISTOR = 'resistor',
  SPEAKER = 'speaker'
}

export interface Component {
  id: string
  type: ComponentType
  x: number
  y: number
  value: number
  unit: string
  powerRating: number
  tolerance: number
  connections: string[]
  // Component-specific properties
  esr?: number // Equivalent Series Resistance (for capacitors)
  dcr?: number // DC Resistance (for inductors)
  impedance?: number // For speakers
  frequency?: number // Resonant frequency for speakers
}

export interface Connection {
  id: string
  fromComponent: string
  toComponent: string
  fromPin: string
  toPin: string
}

export interface CrossoverDesign {
  id: string
  name: string
  components: Component[]
  connections: Connection[]
  createdAt: Date
  modifiedAt: Date
}