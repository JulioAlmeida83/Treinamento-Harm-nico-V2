import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables')
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

export interface ChordProgression {
  id?: string
  name: string
  chords: string[]
  created_at?: string
  updated_at?: string
}

export async function getAllProgressions(): Promise<ChordProgression[]> {
  const { data, error } = await supabase
    .from('chord_progressions')
    .select('*')
    .order('created_at', { ascending: false })

  if (error) {
    console.error('Error fetching progressions:', error)
    return []
  }

  return data || []
}

export async function saveProgression(name: string, chords: string[]): Promise<ChordProgression | null> {
  const allProgressions = await getAllProgressions()

  if (allProgressions.length >= 20) {
    const oldestProgression = allProgressions[allProgressions.length - 1]
    if (oldestProgression.id) {
      await deleteProgression(oldestProgression.id)
    }
  }

  const { data, error } = await supabase
    .from('chord_progressions')
    .insert([
      {
        name,
        chords,
        updated_at: new Date().toISOString()
      }
    ])
    .select()
    .maybeSingle()

  if (error) {
    console.error('Error saving progression:', error)
    return null
  }

  return data
}

export async function updateProgression(id: string, name: string, chords: string[]): Promise<ChordProgression | null> {
  const { data, error } = await supabase
    .from('chord_progressions')
    .update({
      name,
      chords,
      updated_at: new Date().toISOString()
    })
    .eq('id', id)
    .select()
    .maybeSingle()

  if (error) {
    console.error('Error updating progression:', error)
    return null
  }

  return data
}

export async function deleteProgression(id: string): Promise<boolean> {
  const { error } = await supabase
    .from('chord_progressions')
    .delete()
    .eq('id', id)

  if (error) {
    console.error('Error deleting progression:', error)
    return false
  }

  return true
}

export async function getProgressionById(id: string): Promise<ChordProgression | null> {
  const { data, error } = await supabase
    .from('chord_progressions')
    .select('*')
    .eq('id', id)
    .maybeSingle()

  if (error) {
    console.error('Error fetching progression:', error)
    return null
  }

  return data
}
