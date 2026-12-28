import { useContext } from 'react'
import { KitContext } from '../lib/kitContext'

export const useKit = () => useContext(KitContext)
