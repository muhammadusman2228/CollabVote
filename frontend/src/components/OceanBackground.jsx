import React, { useEffect, useRef } from 'react';

function OceanBackground() {
  const canvasRef = useRef(null);
  const mouseRef = useRef({ x: -1000, y: -1000, active: false });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    let animationFrameId;

    // Track mouse position for interactive currents
    const handleMouseMove = (e) => {
      mouseRef.current.x = e.clientX;
      mouseRef.current.y = e.clientY;
      mouseRef.current.active = true;
    };

    const handleMouseLeave = () => {
      mouseRef.current.active = false;
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseleave', handleMouseLeave);

    // Handle resizing with high-DPI (Retina) support to prevent blur
    const resizeCanvas = () => {
      const dpr = window.devicePixelRatio || 1;
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      canvas.style.width = `${window.innerWidth}px`;
      canvas.style.height = `${window.innerHeight}px`;
      ctx.scale(dpr, dpr);
    };
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    // 1. Plankton / Ocean Current Particles
    const particles = [];
    const createParticle = () => ({
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      radius: Math.random() * 1.5 + 0.5,
      speedY: Math.random() * 0.3 + 0.1,
      speedX: Math.random() * 0.2 - 0.1,
      opacity: Math.random() * 0.3 + 0.1,
      depth: Math.random(),
    });

    for (let i = 0; i < 60; i++) {
      particles.push(createParticle());
    }

    // 2. Interactive Water Bubbles
    const bubbles = [];
    const createBubble = () => ({
      x: Math.random() * window.innerWidth,
      y: window.innerHeight + 50,
      radius: Math.random() * 4 + 1.5,
      speedY: Math.random() * 1.2 + 0.8,
      wobble: Math.random() * Math.PI * 2,
      wobbleSpeed: Math.random() * 0.03 + 0.015,
      opacity: Math.random() * 0.4 + 0.1,
    });

    for (let i = 0; i < 25; i++) {
      bubbles.push({
        ...createBubble(),
        y: Math.random() * window.innerHeight,
      });
    }

    // 3. Realistic 3D Fish flock
    const fishList = [];
    // Deep underwater color palette matching the dark slate interface
    const colors = [
      { body: '#38bdf8', fins: 'rgba(56, 189, 248, 0.4)' }, // Sky blue
      { body: '#2dd4bf', fins: 'rgba(45, 212, 191, 0.4)' }, // Teal
      { body: '#6366f1', fins: 'rgba(99, 102, 241, 0.4)' }, // Indigo
    ];

    const createFish = (xPosition = null) => {
      const direction = Math.random() > 0.5 ? 1 : -1;
      const size = Math.random() * 18 + 12; // Length
      const depth = Math.random(); // 0 = far (blurry/slow), 1 = close (sharp/fast)
      
      return {
        x: xPosition !== null ? xPosition : (direction === 1 ? -120 : window.innerWidth + 120),
        y: Math.random() * (window.innerHeight - 150) + 75,
        targetY: Math.random() * (window.innerHeight - 150) + 75,
        size,
        direction,
        depth,
        // Speed scale based on depth to create a parallax 3D effect
        speedX: (Math.random() * 0.6 + 0.4) * direction * (0.4 + depth * 0.6),
        speedY: 0,
        wiggleSpeed: (Math.random() * 0.08 + 0.05) * (0.6 + depth * 0.4),
        wiggleOffset: Math.random() * 100,
        color: colors[Math.floor(Math.random() * colors.length)],
        turnTimer: Math.random() * 100,
      };
    };

    for (let i = 0; i < 9; i++) {
      fishList.push(createFish(Math.random() * window.innerWidth));
    }

    // Animation Loop
    let time = 0;
    const animate = () => {
      time += 1;
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

      // A. Draw underwater caustics / light rays
      ctx.save();
      const lightGrad = ctx.createLinearGradient(window.innerWidth / 2, 0, window.innerWidth / 2, window.innerHeight);
      lightGrad.addColorStop(0, 'rgba(8, 47, 73, 0.15)');
      lightGrad.addColorStop(0.3, 'rgba(15, 23, 42, 0.1)');
      lightGrad.addColorStop(1, 'rgba(2, 6, 23, 0)');
      ctx.fillStyle = lightGrad;
      ctx.fillRect(0, 0, window.innerWidth, window.innerHeight);

      // Dynamic refracting light beams
      for (let i = 0; i < 4; i++) {
        const xOffset = Math.sin(time * 0.005 + i * 1.5) * (window.innerWidth * 0.15);
        const width = window.innerWidth * 0.25;
        const startX = (window.innerWidth / 5) * (i + 1) + xOffset - width / 2;

        ctx.beginPath();
        const beamGrad = ctx.createLinearGradient(startX, 0, startX + width / 2, window.innerHeight);
        beamGrad.addColorStop(0, 'rgba(56, 189, 248, 0.03)');
        beamGrad.addColorStop(0.5, 'rgba(56, 189, 248, 0.01)');
        beamGrad.addColorStop(1, 'rgba(56, 189, 248, 0)');
        
        ctx.fillStyle = beamGrad;
        ctx.moveTo(startX, 0);
        ctx.lineTo(startX + width, 0);
        ctx.lineTo(startX + width * 1.5, window.innerHeight);
        ctx.lineTo(startX - width * 0.5, window.innerHeight);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();

      // B. Update & Draw Plankton (Deep background particles)
      particles.forEach((p) => {
        p.y -= p.speedY;
        p.x += p.speedX + Math.sin(time * 0.01 + p.y * 0.002) * 0.1;

        // Recirculate
        if (p.y < -10) {
          p.y = window.innerHeight + 10;
          p.x = Math.random() * window.innerWidth;
        }

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius * (0.5 + p.depth * 0.5), 0, Math.PI * 2);
        ctx.fillStyle = `rgba(45, 212, 191, ${p.opacity * (0.4 + p.depth * 0.6)})`;
        ctx.fill();
      });

      // C. Update & Draw Bubbles (Interactive)
      bubbles.forEach((b, index) => {
        b.y -= b.speedY;
        b.wobble += b.wobbleSpeed;
        b.x += Math.sin(b.wobble) * 0.4;

        // Mouse interaction: push bubbles away from cursor
        if (mouseRef.current.active) {
          const dx = b.x - mouseRef.current.x;
          const dy = b.y - mouseRef.current.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 120) {
            const force = (120 - dist) / 120;
            b.x += (dx / dist) * force * 3;
          }
        }

        // Draw bubble with a glossy highlight
        ctx.save();
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.radius, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(255, 255, 255, ${b.opacity})`;
        ctx.lineWidth = 0.8;
        ctx.stroke();

        // Shiny reflection dot
        ctx.beginPath();
        ctx.arc(b.x - b.radius * 0.3, b.y - b.radius * 0.3, b.radius * 0.15, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 255, 255, ${b.opacity + 0.2})`;
        ctx.fill();
        ctx.restore();

        if (b.y < -20) {
          bubbles[index] = createBubble();
        }
      });

      // D. Update & Draw Realistic Fish (With Depth-of-Field Blur!)
      fishList.forEach((fish, index) => {
        // Organic swimming motion: glide towards targetY
        fish.turnTimer -= 1;
        if (fish.turnTimer <= 0) {
          fish.targetY = Math.random() * (window.innerHeight - 150) + 75;
          fish.turnTimer = Math.random() * 200 + 150;
        }

        // Smoothly adjust y velocity towards targetY
        fish.speedY += (fish.targetY - fish.y) * 0.0005;
        fish.speedY = Math.max(-0.4, Math.min(0.4, fish.speedY)); // clamp
        fish.y += fish.speedY;

        // Apply horizontal speed
        fish.x += fish.speedX;

        // Mouse avoidance: Fish swim away if cursor gets too close
        if (mouseRef.current.active) {
          const dx = fish.x - mouseRef.current.x;
          const dy = fish.y - mouseRef.current.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 180) {
            const force = (180 - dist) / 180;
            // Swim away faster horizontally
            fish.x += (dx / dist) * force * 2.5 * fish.direction;
            fish.y += (dy / dist) * force * 1.5;
          }
        }

        // Save context and apply translations
        ctx.save();
        
        // Depth-of-Field Blur: Blur background elements using canvas filter
        const blurAmount = Math.max(0, (1 - fish.depth) * 3); // Max blur 3px
        if (blurAmount > 0.5) {
          ctx.filter = `blur(${blurAmount.toFixed(1)}px)`;
        }

        ctx.translate(fish.x, fish.y);
        ctx.scale(fish.direction, 1); // Flip horizontally depending on direction

        const scale = 0.4 + fish.depth * 0.6; // Scale based on depth
        ctx.scale(scale, scale);

        // Fish wiggling calculation
        const wiggle = Math.sin(time * fish.wiggleSpeed + fish.wiggleOffset);

        // Draw Dorsal/Pectoral Fins (Transparent gradients)
        ctx.fillStyle = fish.color.fins;
        
        // Pectoral Fin
        ctx.beginPath();
        ctx.ellipse(-fish.size * 0.1, fish.size * 0.15, fish.size * 0.3, fish.size * 0.15, Math.PI / 4, 0, Math.PI * 2);
        ctx.fill();

        // Dorsal Fin (Top)
        ctx.beginPath();
        ctx.ellipse(-fish.size * 0.3, -fish.size * 0.25, fish.size * 0.3, fish.size * 0.15, -Math.PI / 6, 0, Math.PI * 2);
        ctx.fill();

        // Draw Main Body (Gradient shading for 3D rounded look)
        const bodyGrad = ctx.createRadialGradient(
          fish.size * 0.2, -fish.size * 0.1, 2,
          0, 0, fish.size
        );
        bodyGrad.addColorStop(0, '#ffffff20');
        bodyGrad.addColorStop(0.3, fish.color.body);
        bodyGrad.addColorStop(1, 'rgba(15, 23, 42, 0.85)'); // Shadow on tail end
        
        ctx.fillStyle = bodyGrad;
        ctx.beginPath();
        ctx.ellipse(0, 0, fish.size, fish.size * 0.32, 0, 0, Math.PI * 2);
        ctx.fill();

        // Draw Organic Tail (Two-lobe fin)
        ctx.fillStyle = fish.color.fins;
        const tailX = -fish.size * 0.95;
        const wagOffset = wiggle * (fish.size * 0.32);

        ctx.beginPath();
        ctx.moveTo(tailX, 0);
        ctx.bezierCurveTo(
          tailX - fish.size * 0.4, -fish.size * 0.65 + wagOffset, 
          tailX - fish.size * 0.6, -fish.size * 0.45 + wagOffset, 
          tailX - fish.size * 0.7, -fish.size * 0.55 + wagOffset
        );
        ctx.lineTo(tailX - fish.size * 0.6, wagOffset);
        ctx.lineTo(tailX - fish.size * 0.7, fish.size * 0.55 + wagOffset);
        ctx.bezierCurveTo(
          tailX - fish.size * 0.6, fish.size * 0.45 + wagOffset, 
          tailX - fish.size * 0.4, fish.size * 0.65 + wagOffset, 
          tailX, 0
        );
        ctx.closePath();
        ctx.fill();

        // Eye (Shiny glass look)
        ctx.beginPath();
        ctx.arc(fish.size * 0.6, -fish.size * 0.12, fish.size * 0.08, 0, Math.PI * 2);
        ctx.fillStyle = 'white';
        ctx.fill();

        ctx.beginPath();
        ctx.arc(fish.size * 0.65, -fish.size * 0.12, fish.size * 0.045, 0, Math.PI * 2);
        ctx.fillStyle = '#0f172a';
        ctx.fill();

        ctx.restore();

        // Recycle off-screen fish
        if (fish.direction === 1 && fish.x > window.innerWidth + 150) {
          fishList[index] = createFish();
        } else if (fish.direction === -1 && fish.x < -150) {
          fishList[index] = createFish();
        }
      });

      animationFrameId = requestAnimationFrame(animate);
    };
    animate();

    // Clean up listeners
    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', resizeCanvas);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 w-full h-full pointer-events-none z-0"
    />
  );
}

export default OceanBackground;
