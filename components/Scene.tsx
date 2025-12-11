'use client'

import { Canvas } from '@react-three/fiber'
import { Environment, ContactShadows, useGLTF } from '@react-three/drei'
import { useRef, useEffect } from 'react'
import * as THREE from 'three'
import html2canvas from 'html2canvas'

function Smartphone(props: any) {
  const { scene } = useGLTF('/smartphone.glb')
  const ref = useRef<THREE.Group>(null)
  
  useEffect(() => {
    if (!scene) return
    
    const renderMockup = async () => {
      try {
        // Créer un élément temporaire
        const mockupElement = document.createElement('div')
        mockupElement.style.position = 'fixed'
        mockupElement.style.left = '-9999px'
        mockupElement.style.top = '-9999px'
        mockupElement.style.width = '390px'
        mockupElement.style.height = '844px'
        
        // HTML pur sans dépendance Tailwind
        mockupElement.innerHTML = `
          <div style="width: 100%; height: 100%; background: white; display: flex; flex-direction: column; font-family: system-ui, -apple-system, sans-serif; overflow: hidden;">
            <!-- WhatsApp Header -->
            <div style="background: #25d366; color: white; padding: 12px 16px; display: flex; align-items: center; gap: 12px; flex-shrink: 0;">
              <div style="width: 40px; height: 40px; border-radius: 50%; background: #ccc; display: flex; align-items: center; justify-content: center; font-size: 14px; font-weight: bold;">X</div>
              <div style="flex: 1;">
                <div style="font-weight: 600; font-size: 16px; margin: 0;">Xoli Support</div>
                <div style="font-size: 12px; color: #c8e6c9; margin: 0;">En ligne</div>
              </div>
              <div style="display: flex; gap: 8px; font-size: 18px;">��</div>
            </div>

            <!-- Chat Messages -->
            <div style="flex: 1; overflow-y: auto; background: #f0f0f0; padding: 12px; display: flex; flex-direction: column; gap: 8px;">
              <div style="display: flex; justify-content: flex-end; margin-bottom: 8px;">
                <div style="padding: 8px 12px; border-radius: 18px; max-width: 70%; word-wrap: break-word; font-size: 13px; background: #dcf8c6;">
                  Bonjour, j'ai une question sur ma commande
                </div>
              </div>

              <div style="display: flex; justify-content: flex-start; margin-bottom: 8px;">
                <div style="padding: 8px 12px; border-radius: 18px; max-width: 70%; word-wrap: break-word; font-size: 13px; background: white; border: 1px solid #ddd;">
                  Bonjour! 👋 Merci de nous contacter. Je suis Xoli, l'assistant IA. Comment puis-je vous aider?
                </div>
              </div>

              <div style="display: flex; justify-content: flex-end; margin-bottom: 8px;">
                <div style="padding: 8px 12px; border-radius: 18px; max-width: 70%; word-wrap: break-word; font-size: 13px; background: #dcf8c6;">
                  Ma commande #12345 n'a pas été livrée
                </div>
              </div>

              <div style="display: flex; justify-content: flex-start; margin-bottom: 8px;">
                <div style="padding: 8px 12px; border-radius: 18px; max-width: 70%; word-wrap: break-word; font-size: 13px; background: white; border: 1px solid #ddd;">
                  Je vais vérifier votre commande. Un instant...
                </div>
              </div>

              <div style="display: flex; justify-content: flex-start; margin-bottom: 8px;">
                <div style="padding: 8px 12px; border-radius: 18px; max-width: 70%; word-wrap: break-word; font-size: 13px; background: white; border: 1px solid #ddd;">
                  <div style="font-weight: 600; margin-bottom: 4px;">📦 Commande #12345</div>
                  <div style="font-size: 12px; margin-bottom: 4px;">Status: <span style="color: #2196F3;">En transit</span></div>
                  <div style="font-size: 12px;">Livraison prévue: 09 Déc</div>
                </div>
              </div>

              <div style="display: flex; justify-content: flex-end; margin-bottom: 8px;">
                <div style="padding: 8px 12px; border-radius: 18px; max-width: 70%; word-wrap: break-word; font-size: 13px; background: #dcf8c6;">
                  Merci! Quand exactement?
                </div>
              </div>

              <div style="display: flex; justify-content: flex-start; margin-bottom: 8px;">
                <div style="padding: 8px 12px; border-radius: 18px; max-width: 70%; word-wrap: break-word; font-size: 13px; background: white; border: 1px solid #ddd;">
                  Entre 14h et 18h demain. SMS 30 min avant.
                </div>
              </div>

              <div style="display: flex; justify-content: flex-end; margin-bottom: 8px;">
                <div style="padding: 8px 12px; border-radius: 18px; max-width: 70%; word-wrap: break-word; font-size: 13px; background: #dcf8c6;">
                  Parfait, merci beaucoup! 😊
                </div>
              </div>

              <div style="display: flex; justify-content: flex-start; margin-bottom: 8px;">
                <div style="padding: 8px 12px; border-radius: 18px; max-width: 70%; word-wrap: break-word; font-size: 13px; background: white; border: 1px solid #ddd;">
                  De rien! Y a-t-il autre chose?
                </div>
              </div>
            </div>

            <!-- Input Area -->
            <div style="background: white; border-top: 1px solid #ddd; padding: 12px; display: flex; align-items: center; gap: 8px; flex-shrink: 0;">
              <span style="color: #25d366; font-size: 18px;">+</span>
              <input type="text" placeholder="Message..." style="flex: 1; padding: 8px 12px; background: #f0f0f0; border-radius: 20px; font-size: 13px; outline: none; border: none; font-family: inherit;" />
              <span style="color: #25d366; font-size: 18px;">📎</span>
              <span style="color: #25d366; font-size: 18px;">🎤</span>
            </div>
          </div>
        `
        
        document.body.appendChild(mockupElement)

        // Convertir en canvas avec meilleure qualité
        const canvas = await html2canvas(mockupElement, {
          width: 390,
          height: 844,
          backgroundColor: '#ffffff',
          scale: 2,
          useCORS: true,
          logging: true,
          allowTaint: true,
          onclone: (clonedDocument) => {
            clonedDocument.body.style.margin = '0'
            clonedDocument.body.style.padding = '0'
          }
        })

        console.log('Canvas généré:', canvas.width, 'x', canvas.height)

        // Créer une texture Three.js
        const texture = new THREE.CanvasTexture(canvas)
        texture.magFilter = THREE.LinearFilter
        texture.minFilter = THREE.LinearFilter
        texture.flipY = false

        console.log('Scene children:', scene.children.length)

        // Appliquer la texture au modèle
        let textureApplied = false
        scene.traverse((child: any) => {
          if (child.isMesh) {
            console.log('Mesh found:', child.name, 'Material:', child.material?.name)
            if (child.material && child.material.name === 'Wallpaper') {
              console.log('Appliquant texture au mesh:', child.name)
              ;(child.material as any).map = texture
              child.material.needsUpdate = true
              textureApplied = true
            }
          }
        })

        if (!textureApplied) {
          console.warn('Texture non appliquée - matériau Wallpaper non trouvé')
        }

        document.body.removeChild(mockupElement)
      } catch (error) {
        console.error('Erreur lors du rendu du mockup:', error)
      }
    }

    renderMockup()
  }, [scene])
  
  return <primitive ref={ref} object={scene} {...props} />
}

export default function Scene() {
  return (
    <div className="w-full h-screen relative flex items-center justify-center">
      <Canvas camera={{ position: [0, 0, 8], fov: 30 }}>
        <ambientLight intensity={0.5} />
        <spotLight position={[10, 10, 10]} angle={0.15} penumbra={1} intensity={1} />
        <Environment preset="city" />
        
        <Smartphone scale={0.5} position={[0, 0, 0]} rotation={[0, 0, 0]} />
        
        <ContactShadows position={[0, -1.5, 0]} opacity={0.4} scale={6} blur={2.5} far={4} />
      </Canvas>
    </div>
  )
}

useGLTF.preload('/smartphone.glb')
