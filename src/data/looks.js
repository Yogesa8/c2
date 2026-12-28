/** Hero colour looks: pot and body, spikes and spots, belly. */
export const LOOKS = [
  { name: 'Teal', body: '#1FB5AD', accent: '#FFC928', belly: '#D9F5F2' },
  { name: 'Yellow', body: '#FFC928', accent: '#F7941D', belly: '#FFF3C4' },
  { name: 'Pink', body: '#EC1C74', accent: '#FFC928', belly: '#FFD3E4' },
  { name: 'Orange', body: '#F7941D', accent: '#1FB5AD', belly: '#FFE6C7' },
  { name: 'Purple', body: '#7B2CBF', accent: '#FFC928', belly: '#E6D3F7' },
]

export const JARS = {
  left: [['Red', '#E5352B'], ['Orange', '#F7941D'], ['Yellow', '#FFC928'], ['Green', '#17A34A']],
  right: [['Teal', '#1FB5AD'], ['Blue', '#2E9BE6'], ['Purple', '#7B2CBF'], ['Pink', '#EC1C74']],
}
export const PAINTS = [...JARS.left, ...JARS.right].map(([, hex]) => hex)
