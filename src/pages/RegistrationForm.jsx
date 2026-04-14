import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { motion, AnimatePresence } from 'framer-motion';
import { Terminal, CheckCircle, AlertTriangle } from 'lucide-react';
import { Link } from 'react-router-dom';

const RegistrationForm = () => {
  const { register, handleSubmit, watch, reset, formState: { errors, isSubmitting } } = useForm({
    shouldUnregister: true,
    defaultValues: {
      registration_type: 'Solo',
      status: 'Student'
    }
  });

  const [toast, setToast] = useState(null);
  const [registrationCount, setRegistrationCount] = useState(null);
  const registrationLimit = 100;
  const redirectTimeoutRef = useRef(null);

  const watchType = watch('registration_type');
  const watchStatus = watch('status');
  const [registrationType, setRegistrationType] = useState('Solo');

  useEffect(() => {
    if (watchType === 'Solo' || watchType === 'Duo') setRegistrationType(watchType);
  }, [watchType]);

  const fetchRegistrationCount = async () => {
    try {
      const res = await fetch('http://localhost:5000/api/registration-count');
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Failed to fetch registration count');
      setRegistrationCount(typeof json.count === 'number' ? json.count : 0);
    } catch (e) {
      // Non-blocking: allow registration attempt, backend still enforces the limit
      console.error(e);
    }
  };

  useEffect(() => {
    fetchRegistrationCount();
  }, []);

  useEffect(() => {
    return () => {
      if (redirectTimeoutRef.current) {
        clearTimeout(redirectTimeoutRef.current);
      }
    };
  }, []);

  const limitReached = useMemo(() => {
    if (typeof registrationCount !== 'number') return false;
    return registrationCount >= registrationLimit;
  }, [registrationCount]);

  const slotsLeft = useMemo(() => {
    if (typeof registrationCount !== 'number') return null;
    return Math.max(0, registrationLimit - registrationCount);
  }, [registrationCount]);

  const onSubmit = async (data) => {
    const normalizedStatus = data.status === 'Working Professional' ? 'Working' : 'Student';

    const payload = watchType === 'Duo'
      ? {
          registration_type: 'Duo',
          lead_name: data.lead_name,
          phone: data.phone,
          email: data.email,
          status: normalizedStatus,
          member2: {
            name: data.member2_name,
            phone: data.member2_phone,
            email: data.member2_email,
          },
          ...(normalizedStatus === 'Student'
            ? { collegeName: data.collegeName, course: data.course }
            : { jobRole: data.jobRole, companyName: data.companyName }),
          instagram: data.instagram,
          linkedin: data.linkedin,
        }
      : {
          registration_type: 'Solo',
          lead_name: data.lead_name,
          phone: data.phone,
          email: data.email,
          status: normalizedStatus,
          ...(normalizedStatus === 'Student'
            ? { collegeName: data.collegeName, course: data.course }
            : { jobRole: data.jobRole, companyName: data.companyName }),
          instagram: data.instagram,
          linkedin: data.linkedin,
        };

    try {
      const response = await fetch('http://localhost:5000/api/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Something went wrong. Try again.');
      }
      
      setToast({ type: 'success', message: 'Registration सफल! Redirecting to WhatsApp group...' });
      reset();
      fetchRegistrationCount();

      redirectTimeoutRef.current = setTimeout(() => {
        window.location.href = 'https://chat.whatsapp.com/JbpTiZFhtqdCIUXyCZvo5Z?mode=gi_t';
      }, 1500);
    } catch (error) {
      console.error(error);
      setToast({ type: 'error', message: error.message || 'Something went wrong. Try again.' });
    }
    
    setTimeout(() => setToast(null), 5000);
  };

  return (
    <div className="min-h-screen py-12 px-4 sm:px-6 flex flex-col justify-center items-center">
      
      {/* Toast Notification */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: -50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -50 }}
            className={`fixed top-4 right-4 z-50 flex items-center gap-3 px-6 py-4 rounded-xl glass-card border-l-4 ${toast.type === 'success' ? 'border-l-neon-green' : 'border-l-red-500'}`}
          >
            {toast.type === 'success' ? <CheckCircle className="text-neon-green" /> : <AlertTriangle className="text-red-500" />}
            <span className="text-sm font-inter tracking-wide">{toast.message}</span>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.div 
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
        className="glass-card w-full max-w-3xl p-8 sm:p-12 relative overflow-hidden"
      >
        {/* Decorative Grid */}
        <div className="absolute inset-0 z-0 bg-[linear-gradient(rgba(0,255,65,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(0,255,65,0.03)_1px,transparent_1px)] bg-[size:30px_30px] pointer-events-none" />

        <div className="relative z-10">
          <div className="flex flex-col items-center mb-10 text-center">
            <motion.div 
              animate={{ rotate: 360 }}
              transition={{ repeat: Infinity, duration: 10, ease: "linear" }}
              className="inline-block p-4 rounded-full border border-neon-green/30 hover:border-neon-green mb-4 shadow-[0_0_15px_rgba(0,255,65,0.2)]"
            >
              <Terminal className="text-neon-green w-8 h-8" />
            </motion.div>
            <h1 className="text-3xl sm:text-4xl font-black font-orbitron neon-text neon-heading-glow mb-2 tracking-wider uppercase">
              MYST X HACKATHON
            </h1>
            <p className="text-gray-400 font-inter max-w-md mx-auto">Join the ultimate coding battle. Register now.</p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
            {/* Title */}
            <div className="flex items-center justify-center">
              <div className="inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-neon-green/30 bg-neon-green/10">
                <span className="text-xs font-orbitron tracking-widest uppercase text-neon-green">
                  {registrationType === 'Solo' ? 'Solo Mode' : 'Duo Mode'}
                </span>
              </div>
            </div>

            {/* Registration Type Toggle */}
            <div className="grid grid-cols-2 gap-4">
              <label
                className={`relative cursor-pointer touch-target flex items-center justify-center rounded-lg border transition-all duration-300 font-orbitron tracking-widest uppercase ${watchType === 'Solo' ? 'border-neon-green bg-neon-green/10 text-neon-green shadow-sm shadow-neon-green/50' : 'border-gray-800 bg-black text-gray-500 hover:border-neon-green/50 hover:text-neon-green/70'}`}
              >
                <input type="radio" value="Solo" {...register('registration_type')} className="sr-only" />
                <span>Solo</span>
              </label>

              <label
                className={`relative cursor-pointer touch-target flex items-center justify-center rounded-lg border transition-all duration-300 font-orbitron tracking-widest uppercase ${watchType === 'Duo' ? 'border-neon-green bg-neon-green/10 text-neon-green shadow-sm shadow-neon-green/50' : 'border-gray-800 bg-black text-gray-500 hover:border-neon-green/50 hover:text-neon-green/70'}`}
              >
                <input type="radio" value="Duo" {...register('registration_type')} className="sr-only" />
                <span>Duo</span>
              </label>
            </div>

            <hr className="border-neon-green/10" />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-inter font-semibold text-gray-300 mb-1 tracking-wide">Lead Name <span className="text-neon-green">*</span></label>
                <input {...register('lead_name', { required: 'Name is required' })} className="input-field touch-target" />
                {errors.lead_name && <span className="text-red-500 text-xs mt-1 block">{errors.lead_name.message}</span>}
              </div>
              
              <div>
                <label className="block text-sm font-inter font-semibold text-gray-300 mb-1 tracking-wide">Contact Number <span className="text-neon-green">*</span></label>
                <input {...register('phone', { required: 'Phone is required' })} className="input-field touch-target" />
                {errors.phone && <span className="text-red-500 text-xs mt-1 block">{errors.phone.message}</span>}
              </div>
              
              <div className="sm:col-span-2">
                <label className="block text-sm font-inter font-semibold text-gray-300 mb-1 tracking-wide">Email Address <span className="text-neon-green">*</span></label>
                <input type="email" {...register('email', { required: 'Email is required' })} className="input-field touch-target" />
                {errors.email && <span className="text-red-500 text-xs mt-1 block">{errors.email.message}</span>}
              </div>

              <AnimatePresence mode="wait">
                {watchType === 'Duo' && (
                  <motion.div
                    key="member2-fields"
                    initial={{ opacity: 0, y: 10, height: 0 }}
                    animate={{ opacity: 1, y: 0, height: 'auto' }}
                    exit={{ opacity: 0, y: 10, height: 0 }}
                    className="sm:col-span-2 overflow-hidden"
                  >
                    <div className="p-4 rounded-xl border border-neon-green/20 bg-black/30 space-y-4">
                      <div className="text-xs font-orbitron tracking-widest uppercase text-neon-green">Member 2 Details</div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                        <div>
                          <label className="block text-sm font-inter font-semibold text-gray-300 mb-1 tracking-wide">Member Name <span className="text-neon-green">*</span></label>
                          <input
                            {...register('member2_name', { required: watchType === 'Duo' ? 'Name is required' : false })}
                            className="input-field touch-target"
                          />
                          {errors.member2_name && <span className="text-red-500 text-xs mt-1 block">{errors.member2_name.message}</span>}
                        </div>

                        <div>
                          <label className="block text-sm font-inter font-semibold text-gray-300 mb-1 tracking-wide">Contact Number <span className="text-neon-green">*</span></label>
                          <input
                            {...register('member2_phone', { required: watchType === 'Duo' ? 'Phone is required' : false })}
                            className="input-field touch-target"
                          />
                          {errors.member2_phone && <span className="text-red-500 text-xs mt-1 block">{errors.member2_phone.message}</span>}
                        </div>

                        <div className="sm:col-span-2">
                          <label className="block text-sm font-inter font-semibold text-gray-300 mb-1 tracking-wide">Email Address <span className="text-neon-green">*</span></label>
                          <input
                            type="email"
                            {...register('member2_email', { required: watchType === 'Duo' ? 'Email is required' : false })}
                            className="input-field touch-target"
                          />
                          {errors.member2_email && <span className="text-red-500 text-xs mt-1 block">{errors.member2_email.message}</span>}
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Status Section */}
              <div className="sm:col-span-2 space-y-4">
                <label className="block text-xs font-orbitron text-neon-green mb-1 tracking-wider">Current Status_</label>
                <div className="flex gap-4">
                  <label className="flex items-center gap-2 cursor-pointer touch-target group">
                    <div className="w-5 h-5 rounded-full border border-gray-600 flex justify-center items-center group-hover:border-neon-green transition-colors">
                      {watchStatus === 'Student' && <div className="w-2.5 h-2.5 bg-neon-green rounded-full shadow-[0_0_5px_#00FF41]" />}
                    </div>
                    <input type="radio" value="Student" {...register('status')} className="sr-only" />
                    <span className={`text-sm tracking-wide ${watchStatus === 'Student' ? 'text-white' : 'text-gray-400 group-hover:text-gray-300'}`}>Student</span>
                  </label>
                  
                  <label className="flex items-center gap-2 cursor-pointer touch-target group">
                    <div className="w-5 h-5 rounded-full border border-gray-600 flex justify-center items-center group-hover:border-neon-green transition-colors">
                      {watchStatus === 'Working Professional' && <div className="w-2.5 h-2.5 bg-neon-green rounded-full shadow-[0_0_5px_#00FF41]" />}
                    </div>
                    <input type="radio" value="Working Professional" {...register('status')} className="sr-only" />
                    <span className={`text-sm tracking-wide ${watchStatus === 'Working Professional' ? 'text-white' : 'text-gray-400 group-hover:text-gray-300'}`}>Working Pro</span>
                  </label>
                </div>
              </div>

              <div className="sm:col-span-2 pt-2">
                <AnimatePresence mode="wait">
                  {watchStatus === 'Student' ? (
                    <motion.div
                      key="student-fields"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 10 }}
                      className="grid grid-cols-1 sm:grid-cols-2 gap-6"
                    >
                      <div>
                        <label className="block text-sm font-inter font-semibold text-gray-300 mb-1 tracking-wide">
                          College Name <span className="text-neon-green">*</span>
                        </label>
                        <input
                          {...register('collegeName', { required: watchStatus === 'Student' ? 'College Name is required' : false })}
                          className="input-field touch-target"
                        />
                        {errors.collegeName && <span className="text-red-500 text-xs mt-1 block">{errors.collegeName.message}</span>}
                      </div>

                      <div>
                        <label className="block text-sm font-inter font-semibold text-gray-300 mb-1 tracking-wide">
                          Course <span className="text-neon-green">*</span>
                        </label>
                        <input
                          {...register('course', { required: watchStatus === 'Student' ? 'Course is required' : false })}
                          className="input-field touch-target"
                        />
                        {errors.course && <span className="text-red-500 text-xs mt-1 block">{errors.course.message}</span>}
                      </div>
                    </motion.div>
                  ) : (
                    <motion.div
                      key="working-fields"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 10 }}
                      className="grid grid-cols-1 sm:grid-cols-2 gap-6"
                    >
                      <div>
                        <label className="block text-sm font-inter font-semibold text-gray-300 mb-1 tracking-wide">
                          Job Role <span className="text-neon-green">*</span>
                        </label>
                        <input
                          {...register('jobRole', { required: watchStatus === 'Working Professional' ? 'Job Role is required' : false })}
                          className="input-field touch-target"
                        />
                        {errors.jobRole && <span className="text-red-500 text-xs mt-1 block">{errors.jobRole.message}</span>}
                      </div>

                      <div>
                        <label className="block text-sm font-inter font-semibold text-gray-300 mb-1 tracking-wide">
                          Company Name <span className="text-neon-green">*</span>
                        </label>
                        <input
                          {...register('companyName', { required: watchStatus === 'Working Professional' ? 'Company Name is required' : false })}
                          className="input-field touch-target"
                        />
                        {errors.companyName && <span className="text-red-500 text-xs mt-1 block">{errors.companyName.message}</span>}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              <div className="sm:col-span-2 pt-4 border-t border-neon-green/10 space-y-4">
                <label className="block text-xs font-orbitron text-neon-green mb-1 tracking-wider">Social Links_</label>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-inter font-semibold text-gray-300 mb-1 tracking-wide">Instagram Link</label>
                    <input {...register('instagram')} className="input-field touch-target" />
                  </div>
                  <div>
                    <label className="block text-sm font-inter font-semibold text-gray-300 mb-1 tracking-wide">LinkedIn Link</label>
                    <input {...register('linkedin')} className="input-field touch-target" />
                  </div>
                </div>
              </div>
            </div>

            <div className="pt-6">
              {limitReached && (
                <div className="mb-4 rounded-lg border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-200">
                  <span className="font-semibold">⚠️ Registration limit reached</span>
                  <div className="text-xs mt-1 text-red-200/80">Registration full (Max 100 reached)</div>
                </div>
              )}

              {slotsLeft !== null && !limitReached && (
                <div className="mb-3 text-xs text-gray-400 font-inter">
                  Slots left: <span className="text-neon-green font-semibold">{slotsLeft}</span> / {registrationLimit}
                </div>
              )}

              <motion.button
                type="submit" 
                disabled={isSubmitting || limitReached}
                whileTap={{ scale: 0.97 }}
                whileHover={{ scale: 1.01 }}
                className={`neon-button w-full flex justify-center items-center gap-2 touch-target ${limitReached ? 'opacity-40 cursor-not-allowed pointer-events-none' : ''}`}
              >
                {isSubmitting ? (
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}
                    className="w-5 h-5 border-2 border-neon-green border-t-transparent rounded-full"
                  />
                ) : (
                  <>Execute Registration <CheckCircle className="w-5 h-5" /></>
                )}
              </motion.button>
            </div>
            
            {/* Admin access intentionally hidden from user view */}
          </form>
        </div>
      </motion.div>
    </div>
  );
};

export default RegistrationForm;
