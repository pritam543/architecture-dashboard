import React, { useState, useEffect, useRef } from 'react';
import * as THREE from 'three';
import {
  Plus, ShieldCheck, Lock, FolderOpen, Upload,
  Eye, Download, X, Filter, Loader2, Maximize2, Trash2, FileText
} from 'lucide-react';

// Paste your deployed Google Apps Script Web App URL below:
const GOOGLE_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbyJCqWK2fTfCCVoyv-IBU0QlZDRiTIpzRxiOAmpREpB2vlQznwpjH67Z4LwuiMyS9bA-g/exec';

const CATEGORIES = [
  'All',
  'Architecture',
  'Turnkey',
  'Landscape',
  'Government',
  'Residential',
  'Interior',
  'Commercial'
];

// 1. Subtle 3D Architectural Background Canvas (Three.js)
function ArchitecturalThreeBackground() {
  const mountRef = useRef(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      60,
      window.innerWidth / window.innerHeight,
      0.1,
      1000
    );
    camera.position.z = 28;

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.appendChild(renderer.domElement);

    const group = new THREE.Group();
    scene.add(group);

    const slateMaterial = new THREE.MeshBasicMaterial({
      color: 0xcbd5e1,
      wireframe: true,
      transparent: true,
      opacity: 0.45
    });

    const amberMaterial = new THREE.MeshBasicMaterial({
      color: 0xf59e0b,
      wireframe: true,
      transparent: true,
      opacity: 0.25
    });

    const shapes = [];
    const geometries = [
      new THREE.BoxGeometry(4.5, 4.5, 4.5),
      new THREE.OctahedronGeometry(3.2, 0),
      new THREE.BoxGeometry(6, 2.5, 3),
      new THREE.TetrahedronGeometry(3, 0)
    ];

    for (let i = 0; i < 14; i++) {
      const geom = geometries[i % geometries.length];
      const mat = i % 3 === 0 ? amberMaterial : slateMaterial;
      const mesh = new THREE.Mesh(geom, mat);

      mesh.position.set(
        (Math.random() - 0.5) * 48,
        (Math.random() - 0.5) * 32,
        (Math.random() - 0.5) * 20 - 5
      );
      mesh.rotation.set(
        Math.random() * Math.PI,
        Math.random() * Math.PI,
        0
      );

      shapes.push({
        mesh,
        rotSpeedX: (Math.random() - 0.5) * 0.004,
        rotSpeedY: (Math.random() - 0.5) * 0.004,
        floatOffset: Math.random() * Math.PI * 2,
        baseY: mesh.position.y
      });

      group.add(mesh);
    }

    const particleCount = 120;
    const particleGeom = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount * 3; i += 3) {
      positions[i] = (Math.random() - 0.5) * 60;
      positions[i + 1] = (Math.random() - 0.5) * 45;
      positions[i + 2] = (Math.random() - 0.5) * 25 - 5;
    }
    particleGeom.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const particleMat = new THREE.PointsMaterial({
      color: 0xd97706,
      size: 0.16,
      transparent: true,
      opacity: 0.45
    });
    const particles = new THREE.Points(particleGeom, particleMat);
    scene.add(particles);

    let mouseX = 0;
    let mouseY = 0;
    let scrollY = window.scrollY;

    const handleMouseMove = (e) => {
      mouseX = (e.clientX / window.innerWidth) * 2 - 1;
      mouseY = -(e.clientY / window.innerHeight) * 2 + 1;
    };

    const handleScroll = () => {
      scrollY = window.scrollY;
    };

    const handleResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleResize);

    let animationFrameId;
    const clock = new THREE.Clock();

    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);
      const elapsed = clock.getElapsedTime();

      shapes.forEach((item) => {
        item.mesh.rotation.x += item.rotSpeedX;
        item.mesh.rotation.y += item.rotSpeedY;
        item.mesh.position.y = item.baseY + Math.sin(elapsed * 0.8 + item.floatOffset) * 0.6;
      });

      group.rotation.y += (mouseX * 0.18 - group.rotation.y) * 0.05;
      group.rotation.x += (-mouseY * 0.14 + scrollY * 0.0006 - group.rotation.x) * 0.05;
      group.position.y = scrollY * 0.008;

      particles.rotation.y = elapsed * 0.02 + mouseX * 0.08;
      particles.position.y = scrollY * 0.005;

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleResize);
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
      geometries.forEach((g) => g.dispose());
      slateMaterial.dispose();
      amberMaterial.dispose();
      particleGeom.dispose();
      particleMat.dispose();
      renderer.dispose();
    };
  }, []);

  return (
    <div
      ref={mountRef}
      className="fixed inset-0 pointer-events-none z-0 overflow-hidden"
      aria-hidden="true"
    />
  );
}

// 2. Interactive 3D Hover Tilt & Scroll Reveal Card Wrapper
function Tilt3DCard({ children, onClick, className = '', index = 0 }) {
  const cardRef = useRef(null);
  const [isVisible, setIsVisible] = useState(false);
  const [tiltStyle, setTiltStyle] = useState({
    transform: 'perspective(1000px) rotateX(0deg) rotateY(0deg) translateZ(0px)',
    glareX: 50,
    glareY: 50,
    isHovered: false
  });

  useEffect(() => {
    const el = cardRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.unobserve(el);
        }
      },
      { threshold: 0.1 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const handleMouseMove = (e) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;

    const rotateX = ((y - centerY) / centerY) * -6;
    const rotateY = ((x - centerX) / centerX) * 6;
    const glareX = (x / rect.width) * 100;
    const glareY = (y / rect.height) * 100;

    setTiltStyle({
      transform: `perspective(1000px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translateZ(14px) scale3d(1.015, 1.015, 1.015)`,
      glareX,
      glareY,
      isHovered: true
    });
  };

  const handleMouseLeave = () => {
    setTiltStyle({
      transform: 'perspective(1000px) rotateX(0deg) rotateY(0deg) translateZ(0px) scale3d(1, 1, 1)',
      glareX: 50,
      glareY: 50,
      isHovered: false
    });
  };

  return (
    <div
      ref={cardRef}
      onClick={onClick}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{
        transform: isVisible
          ? tiltStyle.transform
          : 'perspective(1000px) translateY(28px) translateZ(-40px) rotateX(4deg)',
        opacity: isVisible ? 1 : 0,
        transformStyle: 'preserve-3d',
        transition: tiltStyle.isHovered
          ? 'transform 120ms ease-out, box-shadow 250ms ease'
          : `transform 650ms cubic-bezier(0.22, 1, 0.36, 1) ${Math.min(index * 60, 300)}ms, opacity 650ms ease ${Math.min(index * 60, 300)}ms`
      }}
      className={`relative will-change-transform ${className}`}
    >
      <div
        className="pointer-events-none absolute inset-0 rounded-2xl z-20 transition-opacity duration-300"
        style={{
          opacity: tiltStyle.isHovered ? 0.55 : 0,
          background: `radial-gradient(circle at ${tiltStyle.glareX}% ${tiltStyle.glareY}%, rgba(255, 255, 255, 0.75), rgba(245, 158, 11, 0.08) 45%, transparent 75%)`
        }}
      />
      {children}
    </div>
  );
}

// Helper: Convert File to Base64 for Google Drive Upload
const fileToBase64 = (file) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      const base64String = reader.result.split(',')[1];
      resolve(base64String);
    };
    reader.onerror = (error) => reject(error);
  });
};

export default function App() {
  const [isAdmin, setIsAdmin] = useState(false);
  const [passcode, setPasscode] = useState('');
  const [activeFilter, setActiveFilter] = useState('All');
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);

  // Modals & Forms State
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedProject, setSelectedProject] = useState(null);
  const [previewMedia, setPreviewMedia] = useState(null);

  // New Project Form State
  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState('Architecture');
  const [newDesc, setNewDesc] = useState('');
  const [newFiles, setNewFiles] = useState([]);

  // Add more media to existing project state
  const [additionalFiles, setAdditionalFiles] = useState([]);

  // Fetch Projects from Google Sheets on mount
  useEffect(() => {
    fetchProjects();
  }, []);

  const fetchProjects = async () => {
    if (!GOOGLE_SCRIPT_URL || GOOGLE_SCRIPT_URL.includes('YOUR_GOOGLE_APPS_SCRIPT')) {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      const response = await fetch(GOOGLE_SCRIPT_URL);
      const data = await response.json();
      if (Array.isArray(data)) {
        setProjects(data);
      }
    } catch (error) {
      console.error('Error fetching projects from Google Sheet:', error);
    } finally {
      setLoading(false);
    }
  };

  // Handle Admin Login (Default PIN: 1234)
  const handleLogin = (e) => {
    e.preventDefault();
    if (passcode === '1234') {
      setIsAdmin(true);
      setPasscode('');
    } else {
      alert('Incorrect PIN! (Default PIN is 1234)');
    }
  };

  // Upload Images, Videos, or PDFs to Google Drive via Apps Script
  const uploadFilesToGoogleDrive = async (filesArray) => {
    const uploadedMedia = [];
    for (let fileObj of filesArray) {
      const file = fileObj.file;
      const base64Data = await fileToBase64(file);

      const response = await fetch(GOOGLE_SCRIPT_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'text/plain;charset=utf-8'
        },
        body: JSON.stringify({
          action: 'uploadMedia',
          fileName: file.name,
          mimeType: file.type || 'application/octet-stream',
          base64Data: base64Data
        })
      });

      const result = await response.json();
      if (result.status === 'success' && result.mediaItem) {
        uploadedMedia.push(result.mediaItem);
      } else {
        console.error('Drive upload failed:', result.message);
      }
    }
    return uploadedMedia;
  };

  // Handle File Selection (Images, Videos, PDFs)
  const handleFileChange = (e, isAdditional = false) => {
    const filesArray = Array.from(e.target.files).map(file => {
      let type = 'image';
      if (file.type.startsWith('video')) type = 'video';
      else if (file.type === 'application/pdf') type = 'pdf';

      return {
        file: file,
        previewUrl: URL.createObjectURL(file),
        type: type,
        name: file.name
      };
    });

    if (isAdditional) {
      setAdditionalFiles(prev => [...prev, ...filesArray]);
    } else {
      setNewFiles(prev => [...prev, ...filesArray]);
    }
  };

  // Create New Project & Save to Google Sheet Category Tab
  const handleCreateProject = async (e) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    if (GOOGLE_SCRIPT_URL.includes('YOUR_GOOGLE_APPS_SCRIPT')) {
      alert('Please configure your GOOGLE_SCRIPT_URL in App.jsx first!');
      return;
    }

    try {
      setUploading(true);
      const uploadedMedia = await uploadFilesToGoogleDrive(newFiles);

      const response = await fetch(GOOGLE_SCRIPT_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'text/plain;charset=utf-8'
        },
        body: JSON.stringify({
          action: 'createProject',
          title: newTitle,
          category: newCategory,
          description: newDesc,
          media: uploadedMedia
        })
      });

      const result = await response.json();
      if (result.status === 'success' && result.project) {
        setProjects([result.project, ...projects]);
      } else {
        throw new Error(result.message || 'Failed to save project');
      }

      setNewTitle('');
      setNewDesc('');
      setNewCategory('Architecture');
      setNewFiles([]);
      setShowAddModal(false);
      alert('Project successfully saved to Google Sheet & Notification sent!');
    } catch (error) {
      console.error('Error creating project:', error);
      alert('Failed to create project: ' + error.message);
    } finally {
      setUploading(false);
    }
  };

  // Add More Media (Images, Videos, PDFs) to Selected Project
  const handleAddMoreMedia = async (e) => {
    e.preventDefault();
    if (additionalFiles.length === 0) return;

    try {
      setUploading(true);
      const newlyUploaded = await uploadFilesToGoogleDrive(additionalFiles);
      const updatedMediaList = [...(selectedProject.media || []), ...newlyUploaded];

      const response = await fetch(GOOGLE_SCRIPT_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'text/plain;charset=utf-8'
        },
        body: JSON.stringify({
          action: 'updateMedia',
          id: selectedProject.id,
          category: selectedProject.category,
          media: updatedMediaList,
          notify: true
        })
      });

      const result = await response.json();
      if (result.status !== 'success') {
        throw new Error(result.message || 'Failed to update media');
      }

      const updatedProj = {
        ...selectedProject,
        media: updatedMediaList
      };

      setSelectedProject(updatedProj);
      setProjects(projects.map(p => p.id === updatedProj.id ? updatedProj : p));
      setAdditionalFiles([]);
      alert('New files successfully uploaded and saved to Google Sheet!');
    } catch (error) {
      console.error('Error adding media:', error);
      alert('Failed to upload files: ' + error.message);
    } finally {
      setUploading(false);
    }
  };

  // Delete Individual Media Item from Project
  const handleRemoveMediaItem = async (mediaIdToRemove) => {
    if (!window.confirm('Are you sure you want to delete this file?')) return;

    try {
      const updatedMediaList = selectedProject.media.filter(item => item.id !== mediaIdToRemove);

      const response = await fetch(GOOGLE_SCRIPT_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'text/plain;charset=utf-8'
        },
        body: JSON.stringify({
          action: 'updateMedia',
          id: selectedProject.id,
          category: selectedProject.category,
          media: updatedMediaList,
          notify: false
        })
      });

      const result = await response.json();
      if (result.status !== 'success') {
        throw new Error(result.message || 'Failed to remove media');
      }

      const updatedProj = {
        ...selectedProject,
        media: updatedMediaList
      };

      setSelectedProject(updatedProj);
      setProjects(projects.map(p => p.id === updatedProj.id ? updatedProj : p));
      alert('File removed successfully!');
    } catch (error) {
      console.error('Error removing media:', error);
      alert('Failed to remove file: ' + error.message);
    }
  };

  // Delete Entire Project
  const handleDeleteProject = async (project) => {
    if (!window.confirm('Are you sure you want to delete this entire project? This action cannot be undone!')) return;

    try {
      const response = await fetch(GOOGLE_SCRIPT_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'text/plain;charset=utf-8'
        },
        body: JSON.stringify({
          action: 'deleteProject',
          id: project.id,
          category: project.category
        })
      });

      const result = await response.json();
      if (result.status !== 'success') {
        throw new Error(result.message || 'Failed to delete project');
      }

      setProjects(projects.filter(p => p.id !== project.id));
      setSelectedProject(null);
      alert('Project deleted successfully!');
    } catch (error) {
      console.error('Error deleting project:', error);
      alert('Failed to delete project: ' + error.message);
    }
  };

  // Filter Projects
  const filteredProjects = activeFilter === 'All'
    ? projects
    : projects.filter(p => p.category === activeFilter);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans pb-16 relative overflow-x-hidden">

      {/* Interactive 3D Three.js Background Canvas */}
      <ArchitecturalThreeBackground />

      {/* Header */}
      <header className="bg-white/90 backdrop-blur-md border-b border-slate-200 sticky top-0 z-30 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-4 flex flex-col sm:flex-row justify-between items-center gap-4">
          <div className="flex items-center space-x-3">
            <div className="bg-amber-500 p-2.5 rounded-xl text-white shadow-md transform transition-transform duration-300 hover:scale-105 hover:rotate-3">
              <FolderOpen className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-wide text-slate-900">Architecture Portfolio Dashboard</h1>
              <p className="text-xs text-slate-500">Cloud Connected Site Visits & Media Portal</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {isAdmin ? (
              <div className="flex items-center gap-2 bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-lg text-emerald-700 text-sm font-medium">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                <span>Admin Mode Active</span>
                <button
                  onClick={() => setIsAdmin(false)}
                  className="ml-2 text-xs bg-slate-200 hover:bg-slate-300 px-2.5 py-1 rounded text-slate-700 transition"
                >
                  Logout
                </button>
              </div>
            ) : (
              <form onSubmit={handleLogin} className="flex items-center gap-2">
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-2.5 top-2.5" />
                  <input
                    type="password"
                    placeholder="Admin PIN (1234)"
                    value={passcode}
                    onChange={(e) => setPasscode(e.target.value)}
                    className="bg-slate-100 border border-slate-300 pl-9 pr-3 py-1.5 text-sm rounded-lg focus:outline-none focus:border-amber-500 text-slate-800 w-36"
                  />
                </div>
                <button type="submit" className="bg-amber-600 hover:bg-amber-500 text-white font-semibold px-3.5 py-1.5 rounded-lg text-sm shadow-sm transition transform hover:-translate-y-0.5 active:translate-y-0">
                  Login
                </button>
              </form>
            )}

            {isAdmin && (
              <button
                onClick={() => setShowAddModal(true)}
                className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold px-4 py-2 rounded-xl flex items-center gap-2 shadow-md transition transform hover:-translate-y-0.5 active:translate-y-0"
              >
                <Plus className="w-5 h-5" />
                <span>New Project</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="max-w-7xl mx-auto px-4 mt-6 relative z-10" style={{ perspective: '1200px' }}>

        {/* Category Filters */}
        <div className="flex items-center gap-2 overflow-x-auto pb-4 scrollbar-none">
          <div className="flex items-center text-slate-500 mr-2 text-sm font-medium">
            <Filter className="w-4 h-4 mr-1" /> Filter:
          </div>
          {CATEGORIES.map(category => (
            <button
              key={category}
              onClick={() => setActiveFilter(category)}
              className={`px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-all duration-200 transform hover:-translate-y-0.5 ${activeFilter === category
                ? 'bg-amber-500 text-white shadow-md font-semibold scale-105'
                : 'bg-white/90 backdrop-blur-xs border border-slate-200 text-slate-600 hover:bg-slate-100'
                }`}
            >
              {category}
            </button>
          ))}
        </div>

        {/* Loading State */}
        {loading ? (
          <div className="flex justify-center items-center py-24">
            <Loader2 className="w-10 h-10 animate-spin text-amber-500" />
            <span className="ml-3 text-slate-500 text-sm font-medium">Loading projects from Google Sheets...</span>
          </div>
        ) : (
          /* Projects Grid */
          <div className="mt-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredProjects.length === 0 ? (
              <div className="col-span-full text-center py-16 bg-white/90 backdrop-blur-xs rounded-2xl border border-slate-200 shadow-sm">
                <FolderOpen className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                <p className="text-slate-500 text-lg font-medium">No projects found in this category.</p>
              </div>
            ) : (
              filteredProjects.map((project, idx) => {
                const firstImage = project.media?.find(m => m.type === 'image');
                const firstMedia = project.media?.[0];

                return (
                  <Tilt3DCard
                    key={project.id}
                    index={idx}
                    onClick={() => setSelectedProject(project)}
                    className="bg-white/95 backdrop-blur-xs border border-slate-200 rounded-2xl overflow-hidden shadow-sm hover:shadow-xl hover:border-amber-400 cursor-pointer flex flex-col justify-between group"
                  >
                    <div>
                      {/* Thumbnail Preview */}
                      <div className="h-48 bg-slate-100 relative overflow-hidden">
                        {firstImage ? (
                          <img src={firstImage.url} alt={project.title} className="w-full h-full object-cover group-hover:scale-105 transition duration-500" />
                        ) : firstMedia?.type === 'video' ? (
                          <iframe src={firstMedia.url} title={project.title} className="w-full h-full object-cover pointer-events-none" />
                        ) : firstMedia?.type === 'pdf' ? (
                          <div className="flex flex-col items-center justify-center h-full bg-amber-50/70 text-amber-700">
                            <FileText className="w-12 h-12 mb-2 text-amber-500" />
                            <span className="text-xs font-semibold px-3 truncate max-w-[200px]">{firstMedia.name}</span>
                          </div>
                        ) : (
                          <div className="flex items-center justify-center h-full text-slate-300">
                            <FolderOpen className="w-10 h-10" />
                          </div>
                        )}
                        <span className="absolute top-3 right-3 bg-white/90 backdrop-blur-md text-amber-700 border border-amber-200 text-xs font-semibold px-2.5 py-1 rounded-lg shadow-sm">
                          {project.category}
                        </span>
                      </div>

                      {/* Details */}
                      <div className="p-5">
                        <h3 className="text-lg font-bold text-slate-900 group-hover:text-amber-600 transition">{project.title}</h3>
                        <p className="text-slate-500 text-sm mt-2 line-clamp-2">{project.description || 'No description provided.'}</p>
                      </div>
                    </div>

                    <div className="px-5 pb-5 pt-3 border-t border-slate-100 flex justify-between items-center text-xs text-slate-500">
                      <span>📁 {project.media ? project.media.length : 0} Files uploaded</span>
                      <div className="flex items-center gap-3 relative z-30">
                        {isAdmin && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDeleteProject(project);
                            }}
                            className="text-red-500 hover:text-red-700 p-1 hover:bg-red-50 rounded transition"
                            title="Delete Project"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                        <span className="text-amber-600 font-semibold group-hover:underline flex items-center gap-1">
                          View <Eye className="w-3.5 h-3.5" />
                        </span>
                      </div>
                    </div>
                  </Tilt3DCard>
                );
              })
            )}
          </div>
        )}

      </main>

      {/* Floating Add Button */}
      {isAdmin && (
        <button
          onClick={() => setShowAddModal(true)}
          className="fixed bottom-6 right-6 bg-amber-500 hover:bg-amber-400 text-slate-950 p-4 rounded-full shadow-xl transition transform hover:scale-110 hover:rotate-90 z-20 flex items-center justify-center font-bold"
          title="Add New Project"
        >
          <Plus className="w-6 h-6" />
        </button>
      )}

      {/* MODAL 1: Create New Project */}
      {showAddModal && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-lg overflow-hidden shadow-2xl">
            <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
              <h2 className="text-lg font-bold text-slate-900">Create New Architecture Project</h2>
              <button onClick={() => setShowAddModal(false)} className="text-slate-400 hover:text-slate-700">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateProject} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">Project Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Modern Commercial Complex"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-amber-500 text-slate-900"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">Category</label>
                <select
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-amber-500 text-slate-900"
                >
                  {CATEGORIES.filter(c => c !== 'All').map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">Description / Notes</label>
                <textarea
                  rows="3"
                  placeholder="Site details, client instructions, measurements..."
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-amber-500 text-slate-900"
                ></textarea>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">Upload Site Photos, Videos & PDFs</label>
                <input
                  type="file"
                  multiple
                  accept="image/*,video/*,application/pdf"
                  onChange={handleFileChange}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-4 py-2 text-sm text-slate-600 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-amber-500 file:text-white hover:file:bg-amber-600 cursor-pointer"
                />
                <p className="text-xs text-slate-500 mt-1">{newFiles.length} files selected (Images, Videos, or PDFs).</p>
              </div>

              <div className="pt-4 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100 text-slate-600 hover:bg-slate-200 text-sm font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={uploading}
                  className="px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-bold text-sm shadow-md flex items-center gap-2"
                >
                  {uploading && <Loader2 className="w-4 h-4 animate-spin" />}
                  {uploading ? 'Saving to Google Sheet...' : 'Save Project'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: View Project Details & Media Gallery */}
      {selectedProject && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-4xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">

            {/* Modal Header */}
            <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
              <div>
                <span className="text-xs font-semibold text-amber-700 bg-amber-100 px-2.5 py-1 rounded-md border border-amber-200">
                  {selectedProject.category}
                </span>
                <h2 className="text-xl font-bold text-slate-900 mt-1">{selectedProject.title}</h2>
              </div>
              <div className="flex items-center gap-2">
                {isAdmin && (
                  <button
                    onClick={() => handleDeleteProject(selectedProject)}
                    className="bg-red-50 hover:bg-red-100 text-red-600 border border-red-200 px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition"
                    title="Delete Project"
                  >
                    <Trash2 className="w-3.5 h-3.5" /> Delete Project
                  </button>
                )}
                <button onClick={() => setSelectedProject(null)} className="text-slate-400 hover:text-slate-700 p-2">
                  <X className="w-6 h-6" />
                </button>
              </div>
            </div>

            {/* Modal Body */}
            <div className="p-6 overflow-y-auto space-y-6 flex-1">
              {/* Description */}
              <div>
                <h4 className="text-sm font-semibold text-slate-500 mb-1">Project Description</h4>
                <p className="text-slate-700 bg-slate-50 p-4 rounded-xl border border-slate-200 text-sm leading-relaxed">
                  {selectedProject.description || 'No description provided.'}
                </p>
              </div>

              {/* Add More Media Section (Admin Only) */}
              {isAdmin && (
                <div className="bg-amber-50/50 p-4 rounded-xl border border-amber-200">
                  <h4 className="text-sm font-semibold text-amber-800 mb-2 flex items-center gap-2">
                    <Upload className="w-4 h-4" /> Add More Photos, Videos, or PDFs to this Project
                  </h4>
                  <form onSubmit={handleAddMoreMedia} className="flex flex-col sm:flex-row gap-3 items-center">
                    <input
                      type="file"
                      multiple
                      accept="image/*,video/*,application/pdf"
                      onChange={(e) => handleFileChange(e, true)}
                      className="w-full bg-white border border-slate-300 rounded-xl px-3 py-1.5 text-sm text-slate-600 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-amber-500 file:text-white cursor-pointer"
                    />
                    <button
                      type="submit"
                      disabled={additionalFiles.length === 0 || uploading}
                      className={`w-full sm:w-auto px-5 py-2 rounded-xl font-bold text-sm whitespace-nowrap transition flex items-center justify-center gap-2 ${additionalFiles.length > 0 && !uploading
                        ? 'bg-amber-500 hover:bg-amber-600 text-white shadow-sm'
                        : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                        }`}
                    >
                      {uploading && <Loader2 className="w-4 h-4 animate-spin" />}
                      {uploading ? 'Uploading...' : `Upload (${additionalFiles.length})`}
                    </button>
                  </form>
                </div>
              )}

              {/* Media Gallery Grid with 3D Tilt */}
              <div>
                <h4 className="text-sm font-semibold text-slate-500 mb-3">Project Media & Documents ({selectedProject.media ? selectedProject.media.length : 0} files)</h4>
                <p className="text-xs text-slate-400 mb-3">💡 Tip: Click on any image, video, or PDF to view it full screen. Admin can remove individual files anytime.</p>

                {!selectedProject.media || selectedProject.media.length === 0 ? (
                  <p className="text-slate-400 text-sm py-8 text-center bg-slate-50 rounded-xl border border-dashed border-slate-200">No files uploaded yet.</p>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                    {selectedProject.media.map((item, idx) => (
                      <Tilt3DCard
                        key={item.id || idx}
                        index={idx}
                        className="bg-white border border-slate-200 rounded-xl overflow-hidden group shadow-sm hover:shadow-lg transition"
                      >
                        {/* Admin Delete Individual File Button */}
                        {isAdmin && (
                          <button
                            onClick={() => handleRemoveMediaItem(item.id)}
                            className="absolute top-2 right-2 z-30 bg-red-600 hover:bg-red-700 text-white p-1.5 rounded-full shadow-md opacity-0 group-hover:opacity-100 transition"
                            title="Remove this file"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}

                        <div
                          onClick={() => setPreviewMedia(item)}
                          className="h-32 bg-slate-100 flex items-center justify-center overflow-hidden relative cursor-pointer"
                          title="Click to view full screen"
                        >
                          {item.type === 'image' ? (
                            <img src={item.url} alt={item.name} className="w-full h-full object-cover group-hover:scale-105 transition duration-300" />
                          ) : item.type === 'pdf' ? (
                            <div className="flex flex-col items-center justify-center h-full w-full bg-amber-50/80 text-amber-700 p-2">
                              <FileText className="w-10 h-10 text-amber-500 mb-1" />
                              <span className="text-[10px] font-bold uppercase tracking-wider bg-amber-100 px-2 py-0.5 rounded">PDF Document</span>
                            </div>
                          ) : (
                            <div className="flex flex-col items-center justify-center h-full w-full bg-slate-800 text-white">
                              <Eye className="w-8 h-8 text-amber-400 mb-1" />
                              <span className="text-[10px] font-semibold uppercase tracking-wider">Video File</span>
                            </div>
                          )}
                          <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 transition flex items-center justify-center text-white gap-1 text-xs font-semibold">
                            <Maximize2 className="w-4 h-4" /> View Full
                          </div>
                        </div>
                        <div className="p-2.5 flex justify-between items-center text-xs bg-white border-t border-slate-100 relative z-30">
                          <span className="truncate text-slate-700 max-w-[100px] font-medium">{item.name || `File ${idx + 1}`}</span>
                          <a
                            href={item.downloadUrl || item.url}
                            download
                            target="_blank"
                            rel="noreferrer"
                            className="text-amber-600 hover:text-amber-700 p-1.5 rounded-lg bg-amber-50 hover:bg-amber-100 transition"
                            title="Download File"
                          >
                            <Download className="w-3.5 h-3.5" />
                          </a>
                        </div>
                      </Tilt3DCard>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Modal Footer */}
            <div className="px-6 py-3 border-t border-slate-100 bg-slate-50 flex justify-end">
              <button
                onClick={() => setSelectedProject(null)}
                className="px-4 py-2 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-700 text-sm font-semibold transition"
              >
                Close Gallery
              </button>
            </div>
          </div>
        </div>
      )}

      {/* LIGHTBOX MODAL: Full Screen Image, Video & PDF Viewer */}
      {previewMedia && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="relative max-w-5xl max-h-[90vh] w-full flex flex-col items-center">
            <button
              onClick={() => setPreviewMedia(null)}
              className="absolute -top-12 right-0 text-white hover:text-amber-400 bg-white/10 hover:bg-white/20 p-2.5 rounded-full transition"
              title="Close Preview"
            >
              <X className="w-6 h-6" />
            </button>

            <div className="bg-slate-900 rounded-2xl overflow-hidden shadow-2xl border border-slate-700 max-h-[80vh] flex items-center justify-center p-2 w-full">
              {previewMedia.type === 'image' ? (
                <img src={previewMedia.url} alt={previewMedia.name} className="max-h-[75vh] max-w-full object-contain rounded-lg" />
              ) : previewMedia.type === 'pdf' ? (
                <iframe
                  src={previewMedia.url}
                  title={previewMedia.name}
                  className="w-full h-[75vh] rounded-lg bg-white"
                />
              ) : (
                <iframe
                  src={previewMedia.url}
                  title={previewMedia.name}
                  className="w-full h-[75vh] rounded-lg bg-black"
                  allow="autoplay; fullscreen"
                />
              )}
            </div>

            <div className="mt-4 flex items-center justify-between w-full px-4 text-white bg-slate-900/60 py-3 rounded-xl backdrop-blur-md border border-slate-800">
              <span className="text-sm font-medium truncate max-w-md">📄 {previewMedia.name}</span>
              <a
                href={previewMedia.downloadUrl || previewMedia.url}
                download
                target="_blank"
                rel="noreferrer"
                className="bg-amber-500 hover:bg-amber-400 text-slate-950 px-4 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1.5 shadow-md"
              >
                <Download className="w-4 h-4" /> Download File
              </a>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}