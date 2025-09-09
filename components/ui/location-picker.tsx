'use client'

import React, { useState, useRef, useEffect, useCallback, useMemo } from 'react'
import { Card, CardContent } from './card'
import { Button } from './button'
import { Input } from './input'
import { MapPin, Search, X } from 'lucide-react'

// Types pour la carte Leaflet
interface LeafletMapProps {
  onLocationSelect: (lat: number, lng: number) => void
  initialPosition?: { lat: number; lng: number }
  zoom?: number
}

// Composant de carte intégré (optimisé pour éviter le clignotement)
const MapComponent: React.FC<LeafletMapProps> = React.memo(({ onLocationSelect, initialPosition = { lat: 48.8566, lng: 2.3522 }, zoom = 10 }) => {
  const mapRef = useRef<HTMLDivElement>(null)
  const leafletMapRef = useRef<any>(null)
  const markerRef = useRef<any>(null)
  const isLoadingRef = useRef(false)
  const isInitializedRef = useRef(false)

  useEffect(() => {
    if (typeof window === 'undefined' || !mapRef.current || isLoadingRef.current || isInitializedRef.current) return
    
    isLoadingRef.current = true

    const loadLeaflet = async () => {
      try {
        // Charger CSS Leaflet
        if (!document.querySelector('link[href*="leaflet"]')) {
          const link = document.createElement('link')
          link.rel = 'stylesheet'
          link.href = 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css'
          document.head.appendChild(link)
        }

        // Charger JS Leaflet
        if (!(window as any).L) {
          await new Promise((resolve, reject) => {
            const script = document.createElement('script')
            script.src = 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js'
            script.onload = resolve
            script.onerror = reject
            document.head.appendChild(script)
          })
        }

        // Supprimer carte existante seulement si elle existe et a la méthode remove
        if (leafletMapRef.current && typeof leafletMapRef.current.remove === 'function') {
          try {
            leafletMapRef.current.remove()
          } catch (e) {
            console.warn('Erreur lors de la suppression de la carte:', e)
          }
          leafletMapRef.current = null
        }

        const L = (window as any).L
        if (!L || !mapRef.current) return

        // Créer la carte
        leafletMapRef.current = L.map(mapRef.current, {
          zoomControl: true,
          attributionControl: true
        }).setView([initialPosition.lat, initialPosition.lng], zoom)

        // Couches de cartes
        const baseLayers = {
          "🗺️ Plan": L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '© OpenStreetMap'
          }),
          "🛰️ Satellite": L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {
            attribution: '© Esri'
          }),
          "🏔️ Topographique": L.tileLayer('https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png', {
            attribution: '© OpenTopoMap'
          }),
          "🌙 Mode sombre": L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
            attribution: '© CARTO'
          })
        }

        // Ajouter couche par défaut
        baseLayers["🗺️ Plan"].addTo(leafletMapRef.current)

        // Icônes personnalisées
        const userIcon = L.divIcon({
          html: `<div style="
            position: relative;
            width: 32px;
            height: 40px;
            display: flex;
            align-items: center;
            justify-content: center;
          ">
            <div style="
              background: linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%);
              border: 3px solid white;
              border-radius: 50% 50% 50% 0;
              width: 28px;
              height: 28px;
              display: flex;
              align-items: center;
              justify-content: center;
              transform: rotate(-45deg);
              box-shadow: 0 4px 12px rgba(59, 130, 246, 0.4), 0 2px 6px rgba(0,0,0,0.1);
              animation: pulse 2s infinite;
            ">
              <div style="
                color: white;
                font-size: 14px;
                transform: rotate(45deg);
                font-weight: bold;
              ">📍</div>
            </div>
            <div style="
              position: absolute;
              bottom: -2px;
              left: 50%;
              transform: translateX(-50%);
              width: 6px;
              height: 6px;
              background: #1d4ed8;
              border-radius: 50%;
              opacity: 0.7;
            "></div>
          </div>
          <style>
            @keyframes pulse {
              0% { box-shadow: 0 4px 12px rgba(59, 130, 246, 0.4), 0 2px 6px rgba(0,0,0,0.1), 0 0 0 0 rgba(59, 130, 246, 0.7); }
              70% { box-shadow: 0 4px 12px rgba(59, 130, 246, 0.4), 0 2px 6px rgba(0,0,0,0.1), 0 0 0 10px rgba(59, 130, 246, 0); }
              100% { box-shadow: 0 4px 12px rgba(59, 130, 246, 0.4), 0 2px 6px rgba(0,0,0,0.1), 0 0 0 0 rgba(59, 130, 246, 0); }
            }
          </style>`,
          iconSize: [32, 40],
          iconAnchor: [16, 38]
        })

        const schoolIcon = L.divIcon({
          html: '<div style="background: #2563eb; border: 2px solid white; border-radius: 50%; width: 18px; height: 18px; display: flex; align-items: center; justify-content: center; font-size: 9px;">🎓</div>',
          iconSize: [18, 18],
          iconAnchor: [9, 9]
        })

        const pharmacyIcon = L.divIcon({
          html: '<div style="background: #10b981; border: 2px solid white; border-radius: 50%; width: 18px; height: 18px; display: flex; align-items: center; justify-content: center; font-size: 9px;">💊</div>',
          iconSize: [18, 18],
          iconAnchor: [9, 9]
        })

        const hotelIcon = L.divIcon({
          html: '<div style="background: #f59e0b; border: 2px solid white; border-radius: 50%; width: 18px; height: 18px; display: flex; align-items: center; justify-content: center; font-size: 9px;">🏨</div>',
          iconSize: [18, 18],
          iconAnchor: [9, 9]
        })

        const bankIcon = L.divIcon({
          html: '<div style="background: #8b5cf6; border: 2px solid white; border-radius: 50%; width: 18px; height: 18px; display: flex; align-items: center; justify-content: center; font-size: 9px;">🏦</div>',
          iconSize: [18, 18],
          iconAnchor: [9, 9]
        })

        const hospitalIcon = L.divIcon({
          html: '<div style="background: #dc2626; border: 2px solid white; border-radius: 50%; width: 18px; height: 18px; display: flex; align-items: center; justify-content: center; font-size: 9px;">🏥</div>',
          iconSize: [18, 18],
          iconAnchor: [9, 9]
        })

        // Points d'intérêt MONDIAUX (tous types de commerces et services)
        const GLOBAL_POI = [
          // BÉNIN - Exemples concrets
          { name: "CEG Pilone Cotonou", type: "école", lat: 6.3833, lng: 2.4167, address: "Quartier Pilone, Cotonou" },
          { name: "Marché Dantokpa", type: "marché", lat: 6.3555, lng: 2.4197, address: "Centre-ville, Cotonou" },
          { name: "Pharmacie Nouvelle Cotonou", type: "pharmacie", lat: 6.3703, lng: 2.4347, address: "Rue des Cheminots, Cotonou" },
          { name: "Hôtel du Port", type: "hôtel", lat: 6.3667, lng: 2.4167, address: "Boulevard de la Marina, Cotonou" },
          { name: "Supermarché Erevan", type: "supermarché", lat: 6.3744, lng: 2.4303, address: "Carrefour des Trois Banques, Cotonou" },
          { name: "Centre Commercial Beninplaza", type: "centre commercial", lat: 6.4167, lng: 2.4833, address: "Akpakpa, Cotonou" },
          { name: "Laboratoire BIOLABOR", type: "laboratoire", lat: 6.3583, lng: 2.4289, address: "Rue Dossou, Cotonou" },
          { name: "Boutique Vlisco", type: "boutique", lat: 6.3672, lng: 2.4219, address: "Avenue Clozel, Cotonou" },
          
          // NIGERIA - Lagos
          { name: "Victoria Island Shopping", type: "centre commercial", lat: 6.4281, lng: 3.4219, address: "Victoria Island, Lagos" },
          { name: "Shoprite Ikeja", type: "supermarché", lat: 6.6018, lng: 3.3515, address: "Ikeja City Mall, Lagos" },
          { name: "Lagos University Teaching Hospital", type: "hôpital", lat: 6.5158, lng: 3.3889, address: "Idi-Araba, Lagos" },
          
          // FRANCE - Exemples
          { name: "Carrefour Châtelet", type: "supermarché", lat: 48.8606, lng: 2.3478, address: "Forum des Halles, Paris" },
          { name: "Galeries Lafayette", type: "centre commercial", lat: 48.8738, lng: 2.3320, address: "40 Boulevard Haussmann, Paris" },
          { name: "Laboratoire Cerba", type: "laboratoire", lat: 48.9667, lng: 2.3833, address: "Cergy-Pontoise" },
          
          // USA - New York
          { name: "Times Square Walgreens", type: "pharmacie", lat: 40.7564, lng: -73.9862, address: "Times Square, New York" },
          { name: "Central Park Zoo", type: "zoo", lat: 40.7678, lng: -73.9718, address: "Central Park, New York" },
          { name: "Whole Foods Market", type: "supermarché", lat: 40.7614, lng: -73.9776, address: "Manhattan, New York" },
          
          // MAROC - Casablanca  
          { name: "Morocco Mall", type: "centre commercial", lat: 33.5928, lng: -7.6758, address: "Ain Diab, Casablanca" },
          { name: "Marché Central", type: "marché", lat: 33.5950, lng: -7.6187, address: "Centre-ville, Casablanca" },
          
          // CÔTE D'IVOIRE - Abidjan
          { name: "Supermarché Casino", type: "supermarché", lat: 5.3197, lng: -4.0267, address: "Plateau, Abidjan" },
          { name: "Marché de Treichville", type: "marché", lat: 5.2914, lng: -4.0156, address: "Treichville, Abidjan" },
        ]

        // Groupes POI
        const poiGroups: any = {
          "🎓 Écoles": L.layerGroup(),
          "💊 Pharmacies": L.layerGroup(), 
          "🏨 Hôtels": L.layerGroup(),
          "🏦 Banques": L.layerGroup(),
          "🏥 Hôpitaux": L.layerGroup()
        }

        // API Overpass pour récupérer TOUS les POI en temps réel (optimisé, sans clignotement)
        const loadPOIsFromAPI = async (bounds: any): Promise<void> => {
          return new Promise(async (resolve, reject) => {
            try {
              const bbox = `${bounds.getSouth()},${bounds.getWest()},${bounds.getNorth()},${bounds.getEast()}`
              
              // Requête Overpass optimisée (moins de types pour éviter surcharge)
              const query = `
                [out:json][timeout:15];
                (
                  node["amenity"~"^(school|university|pharmacy|hospital|bank|supermarket|marketplace|atm)$"](${bbox});
                  node["shop"~"^(supermarket|mall|clothes)$"](${bbox});
                  node["tourism"~"^(hotel)$"](${bbox});
                  node["healthcare"~"^(hospital|clinic|laboratory)$"](${bbox});
                );
                out geom;
              `

              const response = await fetch('https://overpass-api.de/api/interpreter', {
                method: 'POST',
                headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
                body: `data=${encodeURIComponent(query)}`
              })

              if (!response.ok) {
                throw new Error(`HTTP ${response.status}`)
              }

              const data = await response.json()
              
              // Nettoyer SEULEMENT les POI dynamiques (pas les statiques)
              Object.keys(poiGroups).forEach(key => {
                if (key.includes('🛒') || key.includes('🏪')) {
                  poiGroups[key].clearLayers()
                }
              })
              
              // Traiter les résultats de manière fluide
              let processedCount = 0
              data.elements?.forEach((element: any) => {
                if (element.lat && element.lon && element.tags) {
                  const tags = element.tags
                  const name = tags.name || tags.brand || `${tags.amenity || tags.shop || 'Point'}`
                  const amenity = tags.amenity || tags.shop || tags.leisure || tags.tourism || tags.healthcare
                  
                  let icon = schoolIcon
                  let groupKey = "🏪 Autres"
                  
                  // Déterminer l'icône et le groupe
                  if (['school', 'university'].includes(amenity)) {
                    icon = schoolIcon
                    groupKey = "🎓 Écoles"
                  } else if (amenity === 'pharmacy') {
                    icon = pharmacyIcon
                    groupKey = "💊 Pharmacies"
                  } else if (amenity === 'hotel') {
                    icon = hotelIcon
                    groupKey = "🏨 Hôtels"
                  } else if (['bank', 'atm'].includes(amenity)) {
                    icon = bankIcon
                    groupKey = "🏦 Banques"
                  } else if (['hospital', 'clinic', 'laboratory'].includes(amenity)) {
                    icon = hospitalIcon
                    groupKey = "🏥 Hôpitaux"
                  } else if (['supermarket', 'marketplace', 'mall'].includes(amenity)) {
                    icon = L.divIcon({
                      html: '<div style="background: #16a34a; border: 2px solid white; border-radius: 50%; width: 18px; height: 18px; display: flex; align-items: center; justify-content: center; font-size: 9px;">🛒</div>',
                      iconSize: [18, 18],
                      iconAnchor: [9, 9]
                    })
                    groupKey = "🛒 Commerces"
                  }

                  // Créer le groupe s'il n'existe pas
                  if (!poiGroups[groupKey]) {
                    poiGroups[groupKey] = L.layerGroup()
                  }

                  const marker = L.marker([element.lat, element.lon], { icon })
                    .bindPopup(`
                      <div style="padding: 8px; min-width: 180px;">
                        <h3 style="margin: 0 0 4px 0; font-weight: bold; font-size: 13px;">${name}</h3>
                        <p style="margin: 0 0 8px 0; font-size: 11px; color: #666;">${amenity} - ${tags['addr:city'] || tags['addr:country'] || 'Localisation'}</p>
                        <button 
                          onclick="window.selectPOI && window.selectPOI(${element.lat}, ${element.lon}, '${name.replace(/'/g, "\\'")}')" 
                          style="background: #2563eb; color: white; border: none; padding: 4px 8px; border-radius: 4px; font-size: 11px; cursor: pointer;"
                        >
                          📍 Sélectionner
                        </button>
                      </div>
                    `)

                  poiGroups[groupKey].addLayer(marker)
                  processedCount++
                }
              })

              console.log(`✅ ${processedCount} POI chargés fluides`)
              resolve()
              
            } catch (error) {
              console.error('⚠️ Erreur POI (mode dégradé):', error)
              resolve() // Continue même en cas d'erreur
            }
          })
        }

        // Chargement fluide des POI (sans clignotement)
        let loadTimeout: any
        let lastLoadedBounds: any = null
        let isLoading = false

        const shouldLoadPOIs = (currentBounds: any) => {
          if (!lastLoadedBounds) return true
          
          // Charger seulement si on a bougé significativement
          const distance = leafletMapRef.current.distance(
            currentBounds.getCenter(),
            lastLoadedBounds.getCenter()
          )
          return distance > 1000 // 1km minimum
        }

        leafletMapRef.current.on('moveend', () => {
          if (isLoading) return
          
          clearTimeout(loadTimeout)
          loadTimeout = setTimeout(() => {
            const bounds = leafletMapRef.current.getBounds()
            if (shouldLoadPOIs(bounds)) {
              isLoading = true
              loadPOIsFromAPI(bounds).finally(() => {
                isLoading = false
                lastLoadedBounds = bounds
              })
            }
          }, 2000) // Attendre 2s pour éviter trop de requêtes
        })

        // Charger les POI initiaux une seule fois
        setTimeout(() => {
          if (!isLoading) {
            isLoading = true
            const bounds = leafletMapRef.current.getBounds()
            loadPOIsFromAPI(bounds).finally(() => {
              isLoading = false
              lastLoadedBounds = bounds
            })
          }
        }, 1500)

        // Contrôle des couches personnalisé (style Google Maps)
        const layersControl = L.control.layers(baseLayers, poiGroups, { 
          collapsed: true,
          position: 'topright'
        }).addTo(leafletMapRef.current)

        // Styling personnalisé pour les contrôles
        const controlElement = (layersControl as any)._container
        if (controlElement) {
          controlElement.style.cssText = `
            background: white !important;
            border: 1px solid #e5e7eb !important;
            border-radius: 8px !important;
            box-shadow: 0 2px 10px rgba(0,0,0,0.1) !important;
            padding: 8px !important;
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif !important;
          `
          
          // Personnaliser les labels
          const labels = controlElement.querySelectorAll('label')
          labels.forEach((label: any) => {
            label.style.cssText = `
              display: flex !important;
              align-items: center !important;
              padding: 4px 0 !important;
              font-size: 13px !important;
              color: #374151 !important;
              cursor: pointer !important;
            `
          })
          
          // Personnaliser les inputs
          const inputs = controlElement.querySelectorAll('input')
          inputs.forEach((input: any) => {
            input.style.cssText = `
              margin-right: 8px !important;
              accent-color: #3b82f6 !important;
            `
          })
        }

        // Fonction globale pour sélectionner POI
        ;(window as any).selectPOI = (lat: number, lng: number, name: string) => {
          onLocationSelect(lat, lng)
          
          if (markerRef.current && leafletMapRef.current) {
            leafletMapRef.current.removeLayer(markerRef.current)
          }

          if (leafletMapRef.current) {
            markerRef.current = L.marker([lat, lng], { icon: userIcon })
              .addTo(leafletMapRef.current)
              .bindPopup(`${name}<br>Lat: ${lat.toFixed(6)}<br>Lng: ${lng.toFixed(6)}`)
              .openPopup()

            leafletMapRef.current.setView([lat, lng], 15)
          }
        }

        // Fonction globale pour supprimer le marqueur courant
        ;(window as any).removeCurrentMarker = () => {
          if (markerRef.current && leafletMapRef.current) {
            leafletMapRef.current.removeLayer(markerRef.current)
            markerRef.current = null
          }
          
          // Réinitialiser la sélection dans le parent
          onLocationSelect(0, 0) // Position par défaut pour indiquer qu'il n'y a plus de sélection
        }

        // Gestion des clics sur la carte
        leafletMapRef.current.on('click', (e: any) => {
          const { lat, lng } = e.latlng
          
          // Supprimer l'ancien marqueur s'il existe
          if (markerRef.current && leafletMapRef.current) {
            leafletMapRef.current.removeLayer(markerRef.current)
          }

          if (leafletMapRef.current) {
            // Créer nouveau marqueur avec option de suppression
            markerRef.current = L.marker([lat, lng], { icon: userIcon })
              .addTo(leafletMapRef.current)
              .bindPopup(`
                <div style="padding: 8px; min-width: 200px; text-align: center;">
                  <h3 style="margin: 0 0 8px 0; font-weight: bold; font-size: 14px;">📍 Position sélectionnée</h3>
                  <div style="margin: 8px 0; font-size: 12px; color: #666;">
                    <strong>Latitude:</strong> ${lat.toFixed(6)}<br>
                    <strong>Longitude:</strong> ${lng.toFixed(6)}
                  </div>
                  <div style="display: flex; gap: 8px; justify-content: center; margin-top: 12px;">
                    <button 
                      onclick="window.confirmLocation && window.confirmLocation(${lat}, ${lng})" 
                      style="background: #10b981; color: white; border: none; padding: 6px 12px; border-radius: 4px; font-size: 12px; cursor: pointer;"
                    >
                      ✅ Confirmer
                    </button>
                    <button 
                      onclick="window.removeMarker && window.removeMarker()" 
                      style="background: #ef4444; color: white; border: none; padding: 6px 12px; border-radius: 4px; font-size: 12px; cursor: pointer;"
                    >
                      🗑️ Supprimer
                    </button>
                  </div>
                </div>
              `)
              .openPopup()

            // Fonctions globales pour les boutons
            ;(window as any).confirmLocation = (lat: number, lng: number) => {
              onLocationSelect(lat, lng)
              if (leafletMapRef.current && markerRef.current) {
                leafletMapRef.current.closePopup()
              }
            }

            ;(window as any).removeMarker = () => {
              if (markerRef.current && leafletMapRef.current) {
                leafletMapRef.current.removeLayer(markerRef.current)
                markerRef.current = null
                leafletMapRef.current.closePopup()
                // Réinitialiser la sélection
                onLocationSelect(null as any, null as any)
              }
            }
          }
        })

        // Marqueur initial
        if (initialPosition.lat !== 48.8566 || initialPosition.lng !== 2.3522) {
          markerRef.current = L.marker([initialPosition.lat, initialPosition.lng], { icon: userIcon })
            .addTo(leafletMapRef.current)
            .bindPopup(`Position actuelle<br>Lat: ${initialPosition.lat.toFixed(6)}<br>Lng: ${initialPosition.lng.toFixed(6)}`)
        }

        isLoadingRef.current = false
        isInitializedRef.current = true
      } catch (error) {
        console.error('Erreur lors du chargement de Leaflet:', error)
        isLoadingRef.current = false
      }
    }

    loadLeaflet()

    return () => {
      try {
        if (leafletMapRef.current && typeof leafletMapRef.current.remove === 'function') {
          leafletMapRef.current.remove()
          leafletMapRef.current = null
        }
        if (markerRef.current) {
          markerRef.current = null
        }
        isLoadingRef.current = false
        isInitializedRef.current = false
      } catch (e) {
        console.warn('Erreur lors du nettoyage de la carte:', e)
      }
    }
  }, [initialPosition.lat, initialPosition.lng, zoom, onLocationSelect])

  return (
    <div className="relative w-full">
      <div 
        ref={mapRef} 
        className="h-[500px] w-full rounded-lg border-2 border-gray-200 overflow-hidden"
        style={{ 
          zIndex: 1,
          maxWidth: '100%',
          maxHeight: '500px'
        }}
      />
      <div className="absolute bottom-3 left-3 bg-white/90 backdrop-blur-sm p-2 rounded-lg shadow-lg text-xs border z-[1000] max-w-[160px]">
        <div className="font-medium text-gray-700">📍 Cliquez sur la carte</div>
        <div className="text-gray-500 mt-1">pour placer un marqueur</div>
      </div>
    </div>
  )
})

interface Location {
  latitude: number
  longitude: number
  description: string
}

interface LocationPickerProps {
  value?: Location | null
  onChange?: (location: Location) => void
  disabled?: boolean
}

export const LocationPicker: React.FC<LocationPickerProps> = ({
  value,
  onChange,
  disabled = false
}) => {
  const [isOpen, setIsOpen] = useState(false)
  const [searchValue, setSearchValue] = useState('')
  const [selectedLocation, setSelectedLocation] = useState<Location | null>(value || null)
  
  // Position initiale stable pour la carte (ne change jamais après l'initialisation)
  const initialMapPosition = useMemo(() => ({ 
    lat: value?.latitude || 48.8566, 
    lng: value?.longitude || 2.3522 
  }), [])
  
  const initialZoom = useMemo(() => 10, [])
  const searchContainerRef = useRef<HTMLDivElement>(null)

  // Fermer les résultats de recherche quand on clique ailleurs
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchContainerRef.current && !searchContainerRef.current.contains(event.target as Node)) {
        setShowSearchResults(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  // Gérer la sélection de localisation depuis Leaflet (fonction stable)
  const handleLocationSelect = useCallback((lat: number, lng: number) => {
    // Si les coordonnées sont 0,0, cela signifie que l'utilisateur a supprimé le marqueur
    if (lat === 0 && lng === 0) {
      setSelectedLocation(null)
      if (onChange) {
        onChange(null as any)
      }
      return
    }

    const newLocation: Location = {
      latitude: lat,
      longitude: lng,
      description: `${lat.toFixed(6)}, ${lng.toFixed(6)}`
    }

    setSelectedLocation(newLocation)
    if (onChange) {
      onChange(newLocation)
    }
  }, [onChange])

  // États pour la recherche API
  const [isSearching, setIsSearching] = useState(false)
  const [apiSearchResults, setApiSearchResults] = useState<any[]>([])

  // Recherche universelle MONDIALE via API Nominatim (OpenStreetMap)
  const searchWithAPI = useCallback(async (query: string) => {
    if (query.length < 3) return []
    
    setIsSearching(true)
    try {
      // Recherche MONDIALE - TOUS PAYS - TOUS TYPES DE LIEUX
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&limit=20&addressdetails=1&extratags=1&dedupe=1`
      )
      const results = await response.json()
      
      return results.map((item: any) => ({
        name: item.display_name,
        lat: parseFloat(item.lat),
        lng: parseFloat(item.lon),
        type: item.type || item.class || 'lieu',
        category: item.class,
        subcategory: item.type,
        importance: item.importance || 0,
        country: item.address?.country || '',
        state: item.address?.state || '',
        city: item.address?.city || item.address?.town || item.address?.village || ''
      })).sort((a: any, b: any) => b.importance - a.importance)
    } catch (error) {
      console.error('Erreur de recherche API:', error)
      return []
    } finally {
      setIsSearching(false)
    }
  }, [])

  // Recherche spécialisée par type de lieu
  const searchByCategory = useCallback(async (query: string, category: string) => {
    if (query.length < 2) return []
    
    setIsSearching(true)
    try {
      // Recherche spécialisée par catégorie
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&category=${category}&limit=15&addressdetails=1`
      )
      const results = await response.json()
      
      return results.map((item: any) => ({
        name: item.display_name,
        lat: parseFloat(item.lat),
        lng: parseFloat(item.lon),
        type: item.type || category,
        category: item.class || category,
        subcategory: item.type,
        importance: item.importance || 0,
        country: item.address?.country || ''
      }))
    } catch (error) {
      console.error('Erreur de recherche spécialisée:', error)
      return []
    } finally {
      setIsSearching(false)
    }
  }, [])

  // Base de données MONDIALE (suggestions rapides pour tous pays)
  const WORLD_SUGGESTIONS = [
    // AFRIQUE - Bénin (exemples que vous avez mentionnés)
    { name: 'Cotonou, Bénin', lat: 6.4023, lng: 2.5195, type: 'ville', country: 'Bénin' },
    { name: 'Porto-Novo, Bénin', lat: 6.4969, lng: 2.6283, type: 'capitale', country: 'Bénin' },
    { name: 'CEG Pilone, Cotonou', lat: 6.3833, lng: 2.4167, type: 'école', country: 'Bénin' },
    { name: 'Marché Dantokpa, Cotonou', lat: 6.3555, lng: 2.4197, type: 'marché', country: 'Bénin' },
    { name: 'Université d\'Abomey-Calavi', lat: 6.4489, lng: 2.3456, type: 'université', country: 'Bénin' },
    
    // AFRIQUE - Autres pays
    { name: 'Lagos, Nigeria', lat: 6.5244, lng: 3.3792, type: 'ville', country: 'Nigeria' },
    { name: 'Accra, Ghana', lat: 5.6037, lng: -0.1870, type: 'capitale', country: 'Ghana' },
    { name: 'Abidjan, Côte d\'Ivoire', lat: 5.3600, lng: -4.0083, type: 'ville', country: 'Côte d\'Ivoire' },
    { name: 'Dakar, Sénégal', lat: 14.6928, lng: -17.4467, type: 'capitale', country: 'Sénégal' },
    { name: 'Casablanca, Maroc', lat: 33.5731, lng: -7.5898, type: 'ville', country: 'Maroc' },
    
    // EUROPE
    { name: 'London, UK', lat: 51.5074, lng: -0.1278, type: 'capitale', country: 'Royaume-Uni' },
    { name: 'Berlin, Germany', lat: 52.5200, lng: 13.4050, type: 'capitale', country: 'Allemagne' },
    { name: 'Rome, Italy', lat: 41.9028, lng: 12.4964, type: 'capitale', country: 'Italie' },
    { name: 'Madrid, Spain', lat: 40.4168, lng: -3.7038, type: 'capitale', country: 'Espagne' },
    
    // AMÉRIQUE
    { name: 'New York, USA', lat: 40.7128, lng: -74.0060, type: 'ville', country: 'États-Unis' },
    { name: 'Los Angeles, USA', lat: 34.0522, lng: -118.2437, type: 'ville', country: 'États-Unis' },
    { name: 'Toronto, Canada', lat: 43.6532, lng: -79.3832, type: 'ville', country: 'Canada' },
    { name: 'São Paulo, Brazil', lat: -23.5505, lng: -46.6333, type: 'ville', country: 'Brésil' },
    
    // ASIE
    { name: 'Tokyo, Japan', lat: 35.6762, lng: 139.6503, type: 'capitale', country: 'Japon' },
    { name: 'Dubai, UAE', lat: 25.2048, lng: 55.2708, type: 'ville', country: 'Émirats Arabes Unis' },
    { name: 'Singapore', lat: 1.3521, lng: 103.8198, type: 'ville-état', country: 'Singapour' },
    { name: 'Mumbai, India', lat: 19.0760, lng: 72.8777, type: 'ville', country: 'Inde' },
    
    // FRANCE (quelques exemples)
    { name: 'Paris', lat: 48.8566, lng: 2.3522, type: 'capitale', country: 'France' },
    { name: 'Lyon', lat: 45.7640, lng: 4.8357, type: 'ville', country: 'France' },
    { name: 'Marseille', lat: 43.2965, lng: 5.3698, type: 'ville', country: 'France' },
    
    // TYPES DE LIEUX (exemples mondiaux)
    { name: 'Times Square, New York', lat: 40.7580, lng: -73.9855, type: 'place', country: 'États-Unis' },
    { name: 'Colosseum, Rome', lat: 41.8902, lng: 12.4922, type: 'monument', country: 'Italie' },
    { name: 'Big Ben, London', lat: 51.5007, lng: -0.1246, type: 'monument', country: 'Royaume-Uni' },
    { name: 'Statue of Liberty, New York', lat: 40.6892, lng: -74.0445, type: 'monument', country: 'États-Unis' },
  ]

  const [searchResults, setSearchResults] = useState<any[]>([])
  const [showSearchResults, setShowSearchResults] = useState(false)

  // Fonction pour recherche manuelle (bouton recherche seulement)
  const handleManualSearch = useCallback(async () => {
    if (!searchValue.trim()) return

    const localResults = WORLD_SUGGESTIONS.filter(location =>
      location.name.toLowerCase().includes(searchValue.toLowerCase()) ||
      location.type.toLowerCase().includes(searchValue.toLowerCase()) ||
      (location.country && location.country.toLowerCase().includes(searchValue.toLowerCase()))
    ).slice(0, 5)

    setSearchResults(localResults)
    setShowSearchResults(true)

    if (searchValue.length > 2) {
      const apiResults = await searchWithAPI(searchValue)
      const allResults = [...localResults, ...apiResults].slice(0, 15)
      setSearchResults(allResults)
    }
  }, [searchValue, searchWithAPI])

  // Recherche en temps réel (SEULEMENT pour afficher résultats, PAS DE CHANGEMENT DE CARTE)
  useEffect(() => {
    const searchTimeout = setTimeout(() => {
      if (searchValue.length > 2) {
        // Recherche locale instantanée (SANS toucher à la carte)
        const localResults = WORLD_SUGGESTIONS.filter(location =>
          location.name.toLowerCase().includes(searchValue.toLowerCase()) ||
          location.type.toLowerCase().includes(searchValue.toLowerCase()) ||
          (location.country && location.country.toLowerCase().includes(searchValue.toLowerCase()))
        ).slice(0, 5)

        setSearchResults(localResults)
        setShowSearchResults(true)

        // Recherche API en arrière-plan (SANS affecter la carte)
        searchWithAPI(searchValue).then(apiResults => {
          const allResults = [...localResults, ...apiResults].slice(0, 15)
          setSearchResults(allResults)
        })
      } else {
        setShowSearchResults(false)
        setApiSearchResults([])
        setSearchResults([])
      }
    }, 300) // Debounce 300ms

    return () => clearTimeout(searchTimeout)
  }, [searchValue, searchWithAPI])

  // Sélectionner un résultat de recherche (SEULEMENT quand on clique sur un résultat)
  const selectSearchResult = useCallback((location: any) => {
    try {
      // Utiliser la fonction globale pour déplacer la carte vers la position
      if ((window as any).selectPOI) {
        (window as any).selectPOI(location.lat, location.lng, location.name)
      }
      
      // Mettre à jour SEULEMENT les états nécessaires (PAS de recréation de carte)
      setSearchValue(location.name)
      setShowSearchResults(false)
      
      const newLocation: Location = {
        latitude: location.lat,
        longitude: location.lng,
        description: location.name
      }
      
      setSelectedLocation(newLocation)
      if (onChange) {
        onChange(newLocation)
      }
    } catch (error) {
      console.error('Erreur lors de la sélection du résultat:', error)
    }
  }, [onChange])

  // Obtenir la position actuelle
  const getCurrentLocation = useCallback(() => {
    if (!navigator.geolocation) {
      alert('La géolocalisation n\'est pas supportée par ce navigateur.')
      return
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        try {
          const lat = position.coords.latitude
          const lng = position.coords.longitude
          
          // Utiliser la fonction globale pour déplacer vers la position
          if ((window as any).selectPOI) {
            (window as any).selectPOI(lat, lng, 'Ma position actuelle')
          }
          
          const newLocation: Location = {
            latitude: lat,
            longitude: lng,
            description: `Ma position actuelle`
          }
          
          setSelectedLocation(newLocation)
          if (onChange) {
            onChange(newLocation)
          }
        } catch (error) {
          console.error('Erreur lors du traitement de la géolocalisation:', error)
          alert('Erreur lors du traitement de votre position.')
        }
      },
      (error) => {
        console.error('Erreur de géolocalisation:', error)
        alert('Impossible d\'obtenir votre position.')
      }
    )
  }, [onChange])

  return (
    <div className="space-y-2">
      <div className="flex items-center space-x-2">
        <Button
          type="button"
          variant="outline"
          onClick={() => setIsOpen(true)}
          disabled={disabled}
          className="flex items-center space-x-2"
        >
          <MapPin className="w-4 h-4" />
          <span>
            {selectedLocation ? 'Modifier la localisation' : 'Choisir une localisation'}
          </span>
        </Button>
        {selectedLocation && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => {
              setSelectedLocation(null)
              if (onChange) onChange(null as any)
            }}
            disabled={disabled}
          >
            <X className="w-4 h-4" />
          </Button>
        )}
      </div>

      {selectedLocation && (
        <div className="text-sm text-gray-600 bg-gray-50 p-2 rounded border">
          <strong>Localisation sélectionnée:</strong><br />
          Latitude: {selectedLocation.latitude.toFixed(6)}<br />
          Longitude: {selectedLocation.longitude.toFixed(6)}
        </div>
      )}

      {isOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-2">
          <Card className="w-full max-w-7xl h-[92vh] max-h-[900px] overflow-hidden">
            <CardContent className="p-4 h-full flex flex-col">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-lg font-semibold flex items-center">
                  <span className="mr-2">📍</span>
                  Choisir une localisation
                </h3>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setIsOpen(false)}
                  className="hover:bg-red-100 hover:text-red-600 rounded-full p-2"
                  title="Fermer"
                >
                  <X className="w-5 h-5" />
                </Button>
              </div>

              <div className="space-y-4 mb-6">
                <div className="flex flex-col sm:flex-row gap-3">
                  <div className="flex-1 relative" ref={searchContainerRef}>
                    <div className="flex gap-2">
                      <div className="relative">
                        <Input
                          placeholder="Rechercher n'importe où : villes, quartiers, monuments, écoles, pharmacies..."
                          value={searchValue}
                          onChange={(e) => setSearchValue(e.target.value)}
                          onKeyDown={(e) => e.key === 'Enter' && handleManualSearch()}
                          onFocus={() => searchValue.length > 2 && setShowSearchResults(true)}
                          className="text-base h-11 pr-10"
                        />
                        {isSearching && (
                          <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                            <div className="animate-spin rounded-full h-5 w-5 border-2 border-blue-500 border-t-transparent"></div>
                          </div>
                        )}
                      </div>
                      <Button onClick={handleManualSearch} variant="outline" className="px-4 h-11">
                        <Search className="w-5 h-5" />
                      </Button>
                    </div>
                    
                    {/* Résultats de recherche */}
                    {showSearchResults && (searchResults.length > 0 || isSearching) && (
                      <div className="absolute top-full left-0 right-0 bg-white border border-gray-200 rounded-lg shadow-lg z-10 mt-1 max-h-80 overflow-y-auto">
                        {isSearching && (
                          <div className="px-4 py-3 text-center text-gray-500 text-sm">
                            🔍 Recherche en cours...
                          </div>
                        )}
                        
                        {searchResults.map((result: any, index: number) => (
                          <button
                            key={`${result.lat}-${result.lng}-${index}`}
                            onClick={() => selectSearchResult(result)}
                            className="w-full text-left px-4 py-3 hover:bg-gray-50 border-b border-gray-100 last:border-b-0 flex items-center space-x-3"
                          >
                            <span className="text-lg">
                              {(result.type === 'ville' || result.category === 'place') && '🏙️'}
                              {(result.type === 'école' || result.type === 'université' || result.category === 'amenity' && result.name.includes('École')) && '🎓'}
                              {(result.type === 'pharmacie' || result.category === 'amenity' && result.name.includes('Pharmacie')) && '💊'}
                              {(result.type === 'hôtel' || result.category === 'tourism' && result.name.includes('Hôtel')) && '🏨'}
                              {(result.type === 'banque' || result.category === 'amenity' && result.name.includes('Banque')) && '🏦'}
                              {(result.type === 'hôpital' || result.category === 'amenity' && result.name.includes('Hôpital')) && '🏥'}
                              {result.type === 'monument' && '🏛️'}
                              {result.type === 'musée' && '🏛️'}
                              {result.type === 'château' && '🏰'}
                              {result.type === 'gare' && '🚂'}
                              {result.type === 'aéroport' && '✈️'}
                              {result.type === 'quartier' && '🏘️'}
                              {result.type === 'arrondissement' && '📍'}
                              {!['ville', 'école', 'université', 'pharmacie', 'hôtel', 'banque', 'hôpital', 'monument', 'musée', 'château', 'gare', 'aéroport', 'quartier', 'arrondissement'].includes(result.type) && 
                               !['place', 'amenity', 'tourism'].includes(result.category) && '📍'}
                            </span>
                            <div className="flex-1">
                              <div className="font-medium text-gray-900 text-sm line-clamp-1">{result.name}</div>
                              <div className="text-xs text-gray-500 capitalize flex items-center space-x-2">
                                <span>{result.type}</span>
                                {result.importance && <span className="text-blue-500">★ {result.importance.toFixed(2)}</span>}
                              </div>
                            </div>
                          </button>
                        ))}
                        
                        {!isSearching && searchResults.length === 0 && searchValue.length > 2 && (
                          <div className="px-4 py-3 text-center text-gray-500 text-sm">
                            Aucun résultat trouvé pour "{searchValue}"
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                  
                  <Button
                    onClick={getCurrentLocation}
                    variant="outline"
                    className="whitespace-nowrap px-6 h-11 bg-blue-50 hover:bg-blue-100 text-blue-700 border-blue-300"
                  >
                    <MapPin className="w-4 h-4 mr-2" />
                    Ma position
                  </Button>
                </div>

                {/* Raccourcis de recherche MONDIAUX */}
                <div className="flex flex-wrap gap-2">
                  <span className="text-sm text-gray-600 mr-2">Exemples :</span>
                  {['CEG Pilone Cotonou', 'Marché Dantokpa', 'Lagos Nigeria', 'Times Square', 'Pharmacie', 'Supermarché'].map(term => (
                    <button
                      key={term}
                      onClick={() => setSearchValue(term)}
                      className="px-3 py-1 bg-green-50 hover:bg-green-100 text-green-700 rounded-full text-xs transition-colors"
                    >
                      {term}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex-1">
                <MapComponent
                  onLocationSelect={handleLocationSelect}
                  initialPosition={initialMapPosition}
                  zoom={initialZoom}
                />
              </div>

              <div className="mt-4 space-y-3">
                <div className="bg-gradient-to-r from-blue-50 to-green-50 border border-blue-200 rounded-lg p-4 text-sm">
                  <div className="font-medium text-gray-900 mb-2 flex items-center">
                    <span className="mr-2">🌍</span>
                    Recherche universelle et carte interactive
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-gray-700">
                    <div className="space-y-1">
                      <div>• � <strong>Recherche mondiale</strong> : villes, quartiers, monuments</div>
                      <div>• � <strong>Clic direct</strong> : placement précis sur carte</div>
                      <div>• 🎯 <strong>Géolocalisation</strong> : position automatique</div>
                      <div>• 🗺️ <strong>Calques multiples</strong> : plan, satellite, topo</div>
                    </div>
                    <div className="space-y-1">
                      <div>• 🎓 <strong>Points d'intérêt</strong> : écoles, universités</div>
                      <div>• 🏥 <strong>Services</strong> : hôpitaux, pharmacies</div>
                      <div>• 🏨 <strong>Hébergement</strong> : hôtels et résidences</div>
                      <div>• 🏦 <strong>Finance</strong> : banques et distributeurs</div>
                    </div>
                  </div>
                  <div className="mt-3 text-xs text-gray-600 bg-blue-50 rounded px-3 py-2 border border-blue-200">
                    <strong>💡 Nouveauté :</strong> Recherchez n'importe quel lieu dans le monde ! Tapez "Tour Eiffel", "Champs-Élysées", "Sorbonne" ou même votre quartier. 
                    Utilisez les <strong>calques</strong> (coin haut-droite) pour afficher les points d'intérêt.
                  </div>
                </div>
                
                {selectedLocation && (
                  <div className="space-y-3">
                    <div className="p-2 bg-blue-50 rounded border">
                      <strong>Position sélectionnée:</strong> {selectedLocation.latitude.toFixed(6)}, {selectedLocation.longitude.toFixed(6)}
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Description/Indication de la localisation
                      </label>
                      <Input
                        placeholder="Ex: Deuxième ruelle dans la voie, en face marché Gandhi, troisième portail à droite"
                        value={selectedLocation.description}
                        onChange={(e) => {
                          const newLocation = {
                            ...selectedLocation,
                            description: e.target.value
                          }
                          setSelectedLocation(newLocation)
                          if (onChange) {
                            onChange(newLocation)
                          }
                        }}
                        className="w-full"
                      />
                      <div className="mt-1 text-xs text-gray-500">
                        Ajoutez une description précise pour faciliter la localisation (ex: "En face pharmacie Luli", "Après commissariat Calavie")
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <div className="flex justify-end space-x-3 mt-6 pt-4 border-t">
                <Button
                  variant="outline"
                  onClick={() => setIsOpen(false)}
                  className="px-8 h-11 text-base"
                >
                  Annuler
                </Button>
                <Button
                  onClick={() => setIsOpen(false)}
                  disabled={!selectedLocation}
                  className="px-8 h-11 text-base bg-blue-600 hover:bg-blue-700"
                >
                  Confirmer la localisation
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  )
}
