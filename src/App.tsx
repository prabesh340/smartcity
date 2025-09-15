import React, { useState, useEffect, useRef } from 'react';
import { Toaster } from 'react-hot-toast';
import { motion, AnimatePresence } from 'framer-motion';
import { Camera, BarChart3, Search, Upload, Shield, Zap } from 'lucide-react';
import * as THREE from 'three';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import VideoUploader from './components/VideoUploader';
import Dashboard from './components/Dashboard';
import LiveFeed from './components/LiveFeed';
import StatsPanel from './components/StatsPanel';
import EvidenceGallery from './components/EvidenceGallery';
import { ViolationProvider } from './context/ViolationContext';

function App() {
  const [currentView, setCurrentView] = useState<'home' | 'upload' | 'dashboard' | 'evidence'>('home');
  const [isProcessing, setIsProcessing] = useState(false);
  const mountRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const animationFrameRef = useRef<number>();

  useEffect(() => {
    if (!mountRef.current) return;

    // Scene setup
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setClearColor(0x000000, 0);
    mountRef.current.appendChild(renderer.domElement);

    sceneRef.current = scene;
    rendererRef.current = renderer;

    // Create cube particles
    const cubes: THREE.Object3D[] = [];
    const cubeCount = 30;

    for (let i = 0; i < cubeCount; i++) {
      // Create wireframe cube geometry
      const geometry = new THREE.BoxGeometry(0.5, 0.5, 0.5);
      const edges = new THREE.EdgesGeometry(geometry);
      
      // Create glowing line material
      const material = new THREE.LineBasicMaterial({ 
        color: 0x00bcd4,
        transparent: true,
        opacity: 0.6 + Math.random() * 0.4
      });
      
      const cube = new THREE.LineSegments(edges, material);
      
      // Random position
      cube.position.x = (Math.random() - 0.5) * 20;
      cube.position.y = (Math.random() - 0.5) * 20;
      cube.position.z = (Math.random() - 0.5) * 20;
      
      // Random rotation
      cube.rotation.x = Math.random() * Math.PI;
      cube.rotation.y = Math.random() * Math.PI;
      cube.rotation.z = Math.random() * Math.PI;
      
      // Store animation properties
      (cube as any).animationSpeed = {
        rotationX: (Math.random() - 0.5) * 0.02,
        rotationY: (Math.random() - 0.5) * 0.02,
        rotationZ: (Math.random() - 0.5) * 0.02,
        floatSpeed: 0.01 + Math.random() * 0.02,
        floatOffset: Math.random() * Math.PI * 2
      };
      
      cubes.push(cube);
      scene.add(cube);
    }

    camera.position.z = 15;

    // Animation loop
    let time = 0;
    const animate = () => {
      time += 0.01;
      
      cubes.forEach((cube, index) => {
        const props = (cube as any).animationSpeed;
        
        // Rotate cubes
        cube.rotation.x += props.rotationX;
        cube.rotation.y += props.rotationY;
        cube.rotation.z += props.rotationZ;
        
        // Float animation
        cube.position.y += Math.sin(time * props.floatSpeed + props.floatOffset) * 0.01;
        
        // Fade in/out effect
        const material = (cube as THREE.LineSegments).material as THREE.LineBasicMaterial;
        material.opacity = 0.3 + Math.sin(time * 2 + index) * 0.3;
      });

      renderer.render(scene, camera);
      animationFrameRef.current = requestAnimationFrame(animate);
    };

    animate();

    // Handle resize
    const handleResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };

    window.addEventListener('resize', handleResize);

    // Cleanup
    return () => {
      window.removeEventListener('resize', handleResize);
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
      if (mountRef.current && renderer.domElement) {
        mountRef.current.removeChild(renderer.domElement);
      }
      renderer.dispose();
    };
  }, []);

  useEffect(() => {
    // Add some demo violations to localStorage on first load
    if (!localStorage.getItem('violations')) {
      const sampleViolations = [
        {
          id: 1,
          timestamp: new Date().toISOString(),
          location: "5th Ave & Broadway",
          speed: 67,
          speedLimit: 35,
          licensePlate: "ABC-1234",
          vehicle: "BMW 3-Series",
          imageUrl: "https://images.pexels.com/photos/170811/pexels-photo-170811.jpeg",
          status: "pending",
          confidence: 0.96
        },
        {
          id: 2,
          timestamp: new Date(Date.now() - 3600000).toISOString(),
          location: "Main St & 2nd Ave",
          speed: 85,
          speedLimit: 45,
          licensePlate: "XYZ-9876",
          vehicle: "Mercedes C-Class",
          imageUrl: "https://images.pexels.com/photos/116675/pexels-photo-116675.jpeg",
          status: "confirmed",
          confidence: 0.89
        },
        {
          id: 3,
          timestamp: new Date(Date.now() - 7200000).toISOString(),
          location: "Highway 101 Mile 42",
          speed: 95,
          speedLimit: 65,
          licensePlate: "DEF-5555",
          vehicle: "Audi A4",
          imageUrl: "https://images.pexels.com/photos/544542/pexels-photo-544542.jpeg",
          status: "pending",
          confidence: 0.92
        }
      ];
      localStorage.setItem('violations', JSON.stringify(sampleViolations));
    }
  }, []);

  const renderView = () => {
    switch (currentView) {
      case 'home':
        return <Hero onStartDemo={() => setCurrentView('upload')} />;
      case 'upload':
        return (
          <VideoUploader 
            onUploadComplete={() => {
              setIsProcessing(true);
              setTimeout(() => {
                setIsProcessing(false);
                setCurrentView('dashboard');
              }, 3000);
            }}
            isProcessing={isProcessing}
          />
        );
      case 'dashboard':
        return (
          <div className="space-y-8">
            <StatsPanel />
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2">
                <Dashboard />
              </div>
              <div>
                <LiveFeed />
              </div>
            </div>
          </div>
        );
      case 'evidence':
        return <EvidenceGallery />;
      default:
        return <Hero onStartDemo={() => setCurrentView('upload')} />;
    }
  };

  return (
    <ViolationProvider>
      <div className="min-h-screen bg-blue-950 relative overflow-hidden">
        {/* Animated Background */}
        <div className="absolute inset-0 bg-gradient-to-br from-gray-900 via-gray-950 to-black" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-gray-800/20 via-gray-950 to-black" />
        
        {/* Neon Blue Corner Glows */}
        <div className="absolute bottom-0 right-0 w-[800px] h-[800px] bg-cyan-900 rounded-full blur-3xl opacity-20 mix-blend-lighten translate-x-1/2 translate-y-1/2" />
        
        {/* Three.js Canvas Container */}
        <div 
          ref={mountRef}
          className="absolute inset-0 overflow-hidden pointer-events-none"
          style={{ zIndex: 1 }}
        />

        <div className="relative z-10">
          <Navbar 
            currentView={currentView} 
            onNavigate={setCurrentView}
          />
          
          <main className="container mx-auto px-4 py-8">
            <AnimatePresence mode="wait">
              <motion.div
                key={currentView}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.5 }}
              >
                {renderView()}
              </motion.div>
            </AnimatePresence>
          </main>
        </div>

        <Toaster
          position="top-right"
          toastOptions={{
            style: {
              background: 'rgba(15, 23, 42, 0.9)',
              color: '#f1f5f9',
              border: '1px solid rgba(59, 130, 246, 0.3)',
              backdropFilter: 'blur(10px)',
            },
          }}
        />
      </div>
    </ViolationProvider>
  );
}

export default App;