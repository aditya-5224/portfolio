const fs = require('fs');

let code = fs.readFileSync('src/components/Education.js', 'utf8');

const newComponents = `/* ─── Magical Animated Cap & Books ─── */
function AnimatedIllustration({ isHovered }) {
  return (
    <div className="relative w-52 h-52 flex items-center justify-center" style={{ perspective: '1200px' }}>
      
      {/* Bottom Half: Books and Diploma */}
      <motion.div 
        className="absolute inset-0 z-10"
        style={{ clipPath: 'polygon(0 54%, 100% 54%, 100% 100%, 0 100%)' }}
        animate={isHovered ? { scale: 1.05, filter: 'brightness(1.1) drop-shadow(0 10px 20px rgba(255,82,82,0.3))' } : { scale: 1, filter: 'brightness(1) drop-shadow(0 0px 0px rgba(0,0,0,0))' }}
        transition={{ duration: 0.6, type: 'spring', bounce: 0.4 }}
      >
        <img src="/graduation_cap.png" alt="Books" className="w-full h-full object-contain" />
        
        {/* Magical glow coming from the books when "opening" */}
        <AnimatePresence>
          {isHovered && (
             <motion.div 
               className="absolute inset-x-0 h-12 bg-[#ffb74d] blur-2xl opacity-40 z-20"
               style={{ top: '45%' }}
               initial={{ opacity: 0, scaleY: 0 }} 
               animate={{ opacity: 0.6, scaleY: 1 }} 
               exit={{ opacity: 0, scaleY: 0 }}
               transition={{ duration: 0.8 }}
             />
          )}
        </AnimatePresence>
      </motion.div>

      {/* Top Half: The Cap */}
      <motion.div 
        className="absolute inset-0 z-30"
        style={{ clipPath: 'polygon(0 0, 100% 0, 100% 54%, 0 54%)' }}
        animate={isHovered ? { y: -25, rotateZ: [-2, 2, -1, 1, 0], scale: 1.08 } : { y: 0, rotateZ: 0, scale: 1 }}
        transition={{ y: { duration: 0.7, type: 'spring', bounce: 0.5 }, rotateZ: { duration: 4, repeat: Infinity, ease: 'easeInOut' }, scale: { duration: 0.5 } }}
      >
        <img src="/graduation_cap.png" alt="Cap" className="w-full h-full object-contain drop-shadow-2xl" />
        
        {/* The Magical Face overlaying the Cap crown */}
        <AnimatePresence>
          {isHovered && (
            <motion.div
              initial={{ opacity: 0, scale: 0.8, filter: 'blur(4px)' }}
              animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
              exit={{ opacity: 0, scale: 0.8, filter: 'blur(4px)' }}
              transition={{ duration: 0.6, ease: 'easeOut' }}
              className="absolute inset-0 flex items-center justify-center pointer-events-none"
              style={{ top: '-18%' }}
            >
              <svg width="110" height="70" viewBox="0 0 100 80">
                {/* Deep realistic folds mimicking the sorting hat on the black cap */}
                {/* Left brow fold shadow and core */}
                <motion.path d="M 22 45 Q 38 28 50 48" stroke="rgba(0,0,0,0.7)" strokeWidth="6" fill="none" strokeLinecap="round" style={{ filter: 'blur(2px)' }} />
                <motion.path d="M 25 45 Q 38 32 48 47" stroke="rgba(0,0,0,0.9)" strokeWidth="2.5" fill="none" strokeLinecap="round" />
                
                {/* Right brow fold shadow and core */}
                <motion.path d="M 78 45 Q 62 28 50 48" stroke="rgba(0,0,0,0.7)" strokeWidth="6" fill="none" strokeLinecap="round" style={{ filter: 'blur(2px)' }} />
                <motion.path d="M 75 45 Q 62 32 52 47" stroke="rgba(0,0,0,0.9)" strokeWidth="2.5" fill="none" strokeLinecap="round" />
                
                {/* Glowing Eyes */}
                <motion.ellipse cx="36" cy="50" rx="7" ry="4" fill="#ffeb3b" style={{ filter: 'drop-shadow(0 0 8px #ff9800)' }}
                   animate={{ scaleY: [1, 0.1, 1], rx: [7, 6, 7] }} transition={{ duration: 4, repeat: Infinity, repeatDelay: 1.2, ease: "easeInOut" }} />
                <motion.ellipse cx="64" cy="50" rx="7" ry="4" fill="#ffeb3b" style={{ filter: 'drop-shadow(0 0 8px #ff9800)' }}
                   animate={{ scaleY: [1, 0.1, 1], rx: [7, 6, 7] }} transition={{ duration: 4, repeat: Infinity, repeatDelay: 1.2, ease: "easeInOut" }} />
                   
                {/* Pupils */}
                <motion.circle cx="36" cy="50" r="2.5" fill="#d84315" animate={{ x: [-1, 2, -1] }} transition={{ duration: 3, repeat: Infinity }} />
                <motion.circle cx="64" cy="50" r="2.5" fill="#d84315" animate={{ x: [-1, 2, -1] }} transition={{ duration: 3, repeat: Infinity }} />

                {/* Mouth shadow / depth */}
                <motion.path
                  d="M 28 65 Q 50 55 72 65 Q 50 78 28 65"
                  fill="rgba(0,0,0,0.4)"
                  style={{ filter: 'blur(3px)' }}
                  animate={{ d: ["M 28 65 Q 50 55 72 65 Q 50 82 28 65", "M 32 68 Q 50 62 68 68 Q 50 90 32 68", "M 28 65 Q 50 55 72 65 Q 50 82 28 65"] }}
                  transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut' }}
                />
                
                {/* Mouth core */}
                <motion.path
                  d="M 28 65 Q 50 55 72 65 Q 50 75 28 65"
                  fill="#000"
                  stroke="#111" strokeWidth="2"
                  animate={{ 
                    d: [
                      "M 28 65 Q 50 55 72 65 Q 50 75 28 65", 
                      "M 32 68 Q 50 62 68 68 Q 50 85 32 68", 
                      "M 28 65 Q 50 55 72 65 Q 50 75 28 65"
                    ] 
                  }}
                  transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut' }}
                />
              </svg>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      {/* Floating Particles coming from the split area (the "opening" magic) */}
      <AnimatePresence>
        {isHovered && (
          <div className="absolute inset-0 pointer-events-none z-20 flex items-center justify-center">
            {[...Array(12)].map((_, i) => (
               <motion.div
                 key={i}
                 className="absolute w-1.5 h-1.5 rounded-full bg-[#ffeb3b]"
                 style={{ top: '54%', left: \`\${20 + (i * 5)}%\`, filter: 'drop-shadow(0 0 6px #ffb74d)' }}
                 initial={{ opacity: 0, y: 0, scale: 0 }}
                 animate={{ 
                   opacity: [0, 1, 0], 
                   y: -50 - Math.random() * 40, 
                   x: (Math.random() - 0.5) * 60, 
                   scale: [0, 1.5 + Math.random(), 0] 
                 }}
                 transition={{ duration: 1.5 + Math.random(), repeat: Infinity, delay: Math.random() * 0.5 }}
               />
            ))}
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}`;

code = code.replace(/\/\* ─── Magical Animated Cap & Books ─── \*\/(.|\n)*?function AnimatedBook(.|\n)*?<\/motion\.div>\n  \);\n}/m, newComponents);

fs.writeFileSync('src/components/Education.js', code);
console.log('Update Complete');
