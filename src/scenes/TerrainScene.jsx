import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

export default function TerrainScene({ mode = 'hero' }) {
  const host = useRef(null)
  useEffect(() => {
    const root = host.current
    if (!root) return
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
    const lowPower = (navigator.hardwareConcurrency || 8) <= 4 || matchMedia('(max-width: 700px)').matches
    const observer = new IntersectionObserver(entries => {
      if (!entries.some(entry => entry.isIntersecting)) return
      observer.disconnect()
      if (reduced || lowPower || !window.WebGLRenderingContext) { root.classList.add('scene-fallback'); return }
      let renderer
      try { renderer = new THREE.WebGLRenderer({ alpha: true, antialias: false, powerPreference: 'low-power' }) }
      catch { root.classList.add('scene-fallback'); return }
      renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.5))
      renderer.setSize(root.clientWidth, root.clientHeight)
      renderer.outputColorSpace = THREE.SRGBColorSpace
      root.appendChild(renderer.domElement)
      const scene = new THREE.Scene()
      const camera = new THREE.PerspectiveCamera(40, root.clientWidth / root.clientHeight, 0.1, 100)
      camera.position.set(0, mode === 'house' ? 3.8 : 6.4, mode === 'hero' ? 12 : mode === 'house' ? 7.4 : 9)
      camera.lookAt(0, 0, 0)
      const material = new THREE.ShaderMaterial({
        transparent: true, uniforms: { uTime: { value: 0 }, uScroll: { value: 0 }, uGold: { value: new THREE.Color('#f2b544') }, uTeal: { value: new THREE.Color('#2fa39a') } },
        vertexShader: `varying vec2 vUv; varying float vHeight; uniform float uTime; uniform float uScroll; void main(){vUv=uv; vec3 p=position; float h=sin(p.x*1.7+uTime*.24)*.20+cos(p.y*1.35-uTime*.18)*.16+sin((p.x+p.y)*.65)*.13; p.z+=h; p.z*=1.0-uScroll*.85; vHeight=h; gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.0);}`,
        fragmentShader: `varying vec2 vUv; varying float vHeight; uniform float uTime; uniform float uScroll; uniform vec3 uGold; uniform vec3 uTeal; void main(){float contour=abs(fract((vHeight+vUv.x*.055)*17.0)-.5); float line=1.0-smoothstep(.455,.49,contour); float glow=.34+sin(vUv.x*4.0+uTime*.2)*.12; vec3 col=mix(uTeal,uGold,smoothstep(.12,.88,vUv.y+uScroll*.32)); float alpha=line*(.34+glow*.32); gl_FragColor=vec4(col,alpha);}`,
      })
      let terrain
      const buildPieces = []
      if (mode === 'house') {
        const house = new THREE.Group()
        const lineMaterial = new THREE.LineBasicMaterial({ color: '#91e0c8', transparent: true, opacity: .85 })
        const goldMaterial = new THREE.LineBasicMaterial({ color: '#f2b544', transparent: true, opacity: .9 })
        const edges = (geometry, y, materialToUse = lineMaterial, z = 0) => {
          const lines = new THREE.LineSegments(new THREE.EdgesGeometry(geometry), materialToUse)
          lines.position.set(0,y,z); buildPieces.push(lines); house.add(lines); return lines
        }
        edges(new THREE.BoxGeometry(3.9,.18,2.9), -.9, goldMaterial)
        edges(new THREE.BoxGeometry(3.5,1.95,2.5), .12)
        const roofGeo = new THREE.BufferGeometry()
        roofGeo.setAttribute('position', new THREE.Float32BufferAttribute([
          -2,1.13,-1.5, 0,2.65,-1.5, 2,1.13,-1.5, 0,2.65,-1.5,
          0,2.65,-1.5, 0,2.65,1.5, 2,1.13,1.5, 0,2.65,1.5,
          0,2.65,1.5, -2,1.13,1.5, -2,1.13,-1.5, -2,1.13,1.5,
          2,1.13,-1.5, 2,1.13,1.5,
        ],3))
        const roof = new THREE.LineSegments(roofGeo,goldMaterial); buildPieces.push(roof); house.add(roof)
        const windowGeo = new THREE.BufferGeometry()
        windowGeo.setAttribute('position',new THREE.Float32BufferAttribute([
          -.9,-.15,-1.27, -.3,-.15,-1.27, -.3,.55,-1.27, -.9,.55,-1.27,
          .45,-.15,-1.27, 1.05,-.15,-1.27, 1.05,.55,-1.27, .45,.55,-1.27,
        ],3))
        const windows = new THREE.LineSegments(windowGeo,new THREE.LineBasicMaterial({color:'#2fa39a'}));buildPieces.push(windows);house.add(windows)
        house.rotation.y = -.4; scene.add(house)
      } else {
        terrain = new THREE.Mesh(new THREE.PlaneGeometry(18, 12, 160, 110), material)
        terrain.rotation.x = -Math.PI / 2.28; terrain.position.y = -1.1; scene.add(terrain)
        if (mode === 'plot') {
          const gridMat = new THREE.LineBasicMaterial({color:'#7ea896',transparent:true,opacity:.52})
          const grid = new THREE.GridHelper(12,18,'#2fa39a','#2fa39a');grid.position.set(0,-.55,-.25);grid.rotation.x=.06;scene.add(grid)
          const points=[new THREE.Vector3(-1.3,-.46,-1.7),new THREE.Vector3(1.3,-.46,-1.7),new THREE.Vector3(1.3,-.46,.3),new THREE.Vector3(-1.3,-.46,.3),new THREE.Vector3(-1.3,-.46,-1.7)]
          const plotLine=new THREE.Line(new THREE.BufferGeometry().setFromPoints(points),new THREE.LineBasicMaterial({color:'#f2b544'}));scene.add(plotLine)
          const peg=new THREE.Mesh(new THREE.SphereGeometry(.12,12,8),new THREE.MeshBasicMaterial({color:'#ffd98a'}));peg.position.set(0,-.35,-1.7);scene.add(peg)
          buildPieces.push(grid,plotLine,peg)
        }
      }
      const markers = []
      for (let i = 0; i < 7; i++) {
        const marker = new THREE.Mesh(new THREE.SphereGeometry(.055, 10, 8), new THREE.MeshBasicMaterial({ color: '#ffd98a' }))
        marker.position.set(-6 + i * 1.9, -.72 + Math.sin(i * 1.4) * .25, -1.2 - (i % 3) * 1.2)
        scene.add(marker); markers.push(marker)
      }
      let frame = 0
      let active = true
      const clock = new THREE.Clock()
      const render = () => {
        if (!root.isConnected) return
        if (!active || !root.getClientRects().length) { frame = 0; return }
        material.uniforms.uTime.value = clock.getElapsedTime()
        if (mode !== 'house') markers.forEach((marker, i) => { marker.scale.setScalar(.8 + (Math.sin(clock.elapsedTime * 2.2 + i) + 1) * .25) })
        if (mode === 'house') buildPieces.forEach((piece,i)=>{piece.visible=i < 1 + Math.floor((material.uniforms.uScroll.value || 0)*buildPieces.length)})
        renderer.render(scene, camera)
        frame = requestAnimationFrame(render)
      }
      frame = requestAnimationFrame(render)
      const visibility = new IntersectionObserver(entries=>{
        active=entries.some(entry=>entry.isIntersecting)
        if(active&&!frame)frame=requestAnimationFrame(render)
      })
      visibility.observe(root)
      const scrollTrigger = ScrollTrigger.create({ trigger: root, start: 'top 85%', end: 'bottom 20%', scrub: true,
        onUpdate: self => { material.uniforms.uScroll.value = self.progress; camera.position.y = 6.4 - self.progress * 1.2; camera.lookAt(0, 0, 0) } })
      const pointer = event => { const r = root.getBoundingClientRect(); camera.position.x = ((event.clientX-r.left)/r.width-.5)*.45; camera.lookAt(0,0,0) }
      if (mode === 'hero') root.addEventListener('pointermove', pointer, { passive: true })
      const resize = () => { camera.aspect = root.clientWidth / Math.max(1,root.clientHeight); camera.updateProjectionMatrix(); renderer.setSize(root.clientWidth,root.clientHeight) }
      const resizeObserver = new ResizeObserver(resize); resizeObserver.observe(root)
      root._sceneCleanup = () => { cancelAnimationFrame(frame); visibility.disconnect(); scrollTrigger.kill(); resizeObserver.disconnect(); root.removeEventListener('pointermove',pointer); terrain?.geometry.dispose(); material.dispose(); markers.forEach(m=>{m.geometry.dispose();m.material.dispose()}); buildPieces.forEach(piece=>{piece.geometry?.dispose();piece.material?.dispose()}); renderer.dispose(); renderer.domElement.remove() }
    }, { rootMargin: '100px' })
    observer.observe(root)
    return () => { observer.disconnect(); root._sceneCleanup?.() }
  }, [mode])
  return <div ref={host} className={`terrain-canvas scene-${mode}`} aria-hidden="true"><div className="terrain-css-fallback"/></div>
}
