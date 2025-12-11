'use client'

import { FormEvent, useState } from 'react'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'

export default function ContactSection() {
  const [formData, setFormData] = useState({
    nom: '',
    email: '',
    telephone: '',
    message: '',
  })

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    console.log('Formulaire envoyé :', formData)
    setFormData({ nom: '', email: '', telephone: '', message: '' })
  }

  return (
    <section className="py-24 px-4 md:px-8 flex justify-center items-center bg-gray-100">
      <div className=" rounded-[2.5rem] p-8 md:p-16 w-full max-w-7xl grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-24">
        {/* Colonne gauche */}
        <div className="flex flex-col justify-between space-y-12">
          <div>
            <div className="text-sm font-semibold text-gray-500 mb-8 uppercase tracking-wider">XOLI.FR</div>
            <h2 className="text-5xl md:text-6xl font-bold text-gray-900 mb-12 tracking-tight">Nous contacter</h2>
            
            <div className="space-y-6">
              <div className="flex gap-1">
                <span className="font-bold text-gray-900 text-lg">Email</span>
                <a href="mailto:hello@xoli.fr" className="text-gray-600 hover:text-gray-900 text-lg underline decoration-gray-400 underline-offset-4">hello@xoli.fr</a>
              </div>
              <div className="flex gap-1">
                <span className="font-bold text-gray-900 text-lg">Téléphone</span>
                <a href="tel:+33123456789" className="text-gray-600 hover:text-gray-900 text-lg underline decoration-gray-400 underline-offset-4">+33 (0) 1 23 45 67 89</a>
              </div>
              <div className="flex gap-1">
                <span className="font-bold text-gray-900 text-lg">Horaires</span>
                <p className="text-gray-600 text-lg">Lun-Dim, 24/24</p>
              </div>
            </div>
          </div>
        </div>

        {/* Colonne droite - Formulaire */}
        <div className="flex flex-col justify-end">
          <form onSubmit={handleSubmit} className="space-y-4">

            <div className="space-y-2">
              <Label htmlFor="email" className="sr-only">Email</Label>
              <Input 
                type="email"
                id="email" 
                name="email" 
                placeholder="Email" 
                value={formData.email}
                onChange={handleChange}
                className="bg-white" 
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="message" className="sr-only">Message</Label>
              <Textarea 
                id="message" 
                name="message" 
                placeholder="Votre message..." 
                value={formData.message}
                onChange={handleChange}
                className="bg-white" 
              />
            </div>
            
            <Button type="submit" size="lg">
              Envoyer le message
            </Button>
          </form>
        </div>
      </div>
    </section>
  )
}
