
import React, { useState, useEffect } from 'react';
import { User } from '../../types';

interface SignupModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSignup: (user: User) => void;
  onSwitchToLogin: () => void;
}

const XIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-6 w-6"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
);

const CheckIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className="text-green-500"><polyline points="20 6 9 17 4 12"></polyline></svg>
);

const EyeIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>
);

const EyeOffIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path><line x1="1" y1="1" x2="23" y2="23"></line></svg>
);

const SignupModal: React.FC<SignupModalProps> = ({ isOpen, onClose, onSignup, onSwitchToLogin }) => {
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    confirmPassword: '',
    reasonSelect: '',
    reasonCustom: '',
    termsAccepted: false
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [touched, setTouched] = useState<{ [key: string]: boolean }>({});

  const usageOptions = [
    "Gestão de Projetos Pessoais",
    "Design de Serviço / UX Profissional",
    "Estudos / Acadêmico",
    "Consultoria para Clientes",
    "Outro (Especificar)"
  ];

  const passwordRequirements = [
    { id: 1, text: "Mínimo de 8 caracteres", validator: (pw: string) => pw.length >= 8 },
    { id: 2, text: "Pelo menos uma letra maiúscula", validator: (pw: string) => /[A-Z]/.test(pw) },
    { id: 3, text: "Pelo menos um número", validator: (pw: string) => /[0-9]/.test(pw) },
    { id: 4, text: "Pelo menos um caractere especial", validator: (pw: string) => /[!@#$%^&*(),.?":{}|<>]/.test(pw) },
  ];

  if (!isOpen) return null;

  const handleChange = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (touched[field]) {
        // Clear specific error on change if already touched
         setErrors(prev => ({...prev, [field]: ''}));
    }
  };

  const validate = () => {
    const newErrors: { [key: string]: string } = {};

    if (!formData.firstName.trim()) newErrors.firstName = "Nome é obrigatório.";
    if (!formData.lastName.trim()) newErrors.lastName = "Sobrenome é obrigatório.";
    if (!formData.email.trim()) {
        newErrors.email = "E-mail é obrigatório.";
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
        newErrors.email = "E-mail inválido.";
    }

    // Password validation based on requirements
    const failedRequirements = passwordRequirements.filter(req => !req.validator(formData.password));
    if (failedRequirements.length > 0) {
        newErrors.password = "A senha não atende a todos os requisitos.";
    }

    if (formData.password !== formData.confirmPassword) {
        newErrors.confirmPassword = "As senhas não coincidem.";
    }

    if (!formData.reasonSelect) {
        newErrors.reason = "Selecione um motivo.";
    } else if (formData.reasonSelect === "Outro (Especificar)" && !formData.reasonCustom.trim()) {
        newErrors.reasonCustom = "Por favor, especifique o motivo.";
    }

    if (!formData.termsAccepted) {
        newErrors.terms = "Você deve aceitar os termos.";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleBlur = (field: string) => {
      setTouched(prev => ({...prev, [field]: true}));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setTouched({
        firstName: true, lastName: true, email: true, password: true, confirmPassword: true, reasonSelect: true, reasonCustom: true
    });
    
    if (validate()) {
      const reason = formData.reasonSelect === "Outro (Especificar)" ? formData.reasonCustom : formData.reasonSelect;
      const newUser: User = {
          id: '', // ID will be generated in App.tsx
          firstName: formData.firstName,
          lastName: formData.lastName,
          email: formData.email,
          password: formData.password,
          reason: reason
      };
      // Simulate API call
      setTimeout(() => {
        onSignup(newUser);
      }, 500);
    }
  };

  const inputClass = (error: string | undefined) => `w-full px-4 py-3 bg-white text-gray-900 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all shadow-sm ${error ? 'border-red-500' : 'border-gray-300'}`;
  const labelClass = "block text-sm font-medium text-gray-700 mb-1.5";

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[200] flex justify-center items-center p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-xl my-8 animate-in fade-in zoom-in duration-200 flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="flex justify-between items-center p-6 border-b border-gray-100">
            <h2 className="text-2xl font-bold text-gray-900">Crie sua conta</h2>
            <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition-colors">
                <XIcon />
            </button>
        </div>

        <div className="p-8 overflow-y-auto custom-scrollbar">
            <form onSubmit={handleSubmit} className="space-y-5">
                
                {/* Name Row */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label className={labelClass}>Nome <span className="text-red-500">*</span></label>
                        <input
                            type="text"
                            value={formData.firstName}
                            onChange={(e) => handleChange('firstName', e.target.value)}
                            onBlur={() => handleBlur('firstName')}
                            className={inputClass(errors.firstName)}
                            placeholder="Seu nome"
                        />
                        {errors.firstName && <p className="mt-1 text-xs text-red-500">{errors.firstName}</p>}
                    </div>
                    <div>
                        <label className={labelClass}>Sobrenome <span className="text-red-500">*</span></label>
                        <input
                            type="text"
                            value={formData.lastName}
                            onChange={(e) => handleChange('lastName', e.target.value)}
                            onBlur={() => handleBlur('lastName')}
                            className={inputClass(errors.lastName)}
                            placeholder="Seu sobrenome"
                        />
                         {errors.lastName && <p className="mt-1 text-xs text-red-500">{errors.lastName}</p>}
                    </div>
                </div>

                {/* Email */}
                <div>
                    <label className={labelClass}>E-mail profissional <span className="text-red-500">*</span></label>
                    <input
                        type="email"
                        value={formData.email}
                        onChange={(e) => handleChange('email', e.target.value)}
                        onBlur={() => handleBlur('email')}
                        className={inputClass(errors.email)}
                        placeholder="nome@empresa.com"
                    />
                    {errors.email && <p className="mt-1 text-xs text-red-500">{errors.email}</p>}
                </div>

                {/* Reason Select */}
                <div>
                     <label className={labelClass}>Como você pretende usar o Symbio? <span className="text-red-500">*</span></label>
                     <select
                        value={formData.reasonSelect}
                        onChange={(e) => handleChange('reasonSelect', e.target.value)}
                        onBlur={() => handleBlur('reasonSelect')}
                        className={inputClass(errors.reason)}
                     >
                        <option value="" disabled>Selecione uma opção</option>
                        {usageOptions.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                     </select>
                     {errors.reason && <p className="mt-1 text-xs text-red-500">{errors.reason}</p>}
                </div>

                {/* Custom Reason Input */}
                {formData.reasonSelect === "Outro (Especificar)" && (
                    <div className="animate-in fade-in slide-in-from-top-2">
                        <label className={labelClass}>Especifique o motivo <span className="text-red-500">*</span></label>
                        <input
                            type="text"
                            value={formData.reasonCustom}
                            onChange={(e) => handleChange('reasonCustom', e.target.value)}
                            onBlur={() => handleBlur('reasonCustom')}
                            className={inputClass(errors.reasonCustom)}
                            placeholder="Digite seu objetivo..."
                        />
                        {errors.reasonCustom && <p className="mt-1 text-xs text-red-500">{errors.reasonCustom}</p>}
                    </div>
                )}

                {/* Password */}
                <div>
                    <label className={labelClass}>Senha <span className="text-red-500">*</span></label>
                    <div className="relative">
                        <input
                            type={showPassword ? "text" : "password"}
                            value={formData.password}
                            onChange={(e) => handleChange('password', e.target.value)}
                            onBlur={() => handleBlur('password')}
                            className={`${inputClass(errors.password)} pr-10`}
                            placeholder="*************"
                        />
                        <button
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 focus:outline-none"
                        >
                            {showPassword ? <EyeOffIcon /> : <EyeIcon />}
                        </button>
                    </div>
                    {/* Password Requirements Visualization */}
                    <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {passwordRequirements.map(req => {
                            const met = req.validator(formData.password);
                            return (
                                <div key={req.id} className="flex items-center gap-2">
                                    <div className={`w-4 h-4 rounded-full flex items-center justify-center shrink-0 border ${met ? 'bg-green-100 border-green-500' : 'bg-gray-100 border-gray-300'}`}>
                                        {met && <CheckIcon />}
                                    </div>
                                    <span className={`text-xs ${met ? 'text-green-700' : 'text-gray-500'}`}>{req.text}</span>
                                </div>
                            )
                        })}
                    </div>
                </div>

                {/* Confirm Password */}
                <div>
                    <label className={labelClass}>Confirmar Senha <span className="text-red-500">*</span></label>
                    <div className="relative">
                        <input
                            type={showConfirmPassword ? "text" : "password"}
                            value={formData.confirmPassword}
                            onChange={(e) => handleChange('confirmPassword', e.target.value)}
                            onBlur={() => handleBlur('confirmPassword')}
                            className={`${inputClass(errors.confirmPassword)} pr-10`}
                            placeholder="*************"
                        />
                        <button
                            type="button"
                            onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                            className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 focus:outline-none"
                        >
                            {showConfirmPassword ? <EyeOffIcon /> : <EyeIcon />}
                        </button>
                    </div>
                     {errors.confirmPassword && <p className="mt-1 text-xs text-red-500">{errors.confirmPassword}</p>}
                </div>

                {/* Terms */}
                <div className="pt-2">
                    <label className="flex items-start gap-3 cursor-pointer group">
                        <div className="flex h-5 items-center">
                            <input
                                type="checkbox"
                                checked={formData.termsAccepted}
                                onChange={(e) => handleChange('termsAccepted', e.target.checked)}
                                className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
                            />
                        </div>
                        <div className="text-sm text-gray-600">
                            Li e concordo com os <a href="#" className="text-blue-600 hover:underline">Termos de Uso</a> e <a href="#" className="text-blue-600 hover:underline">Política de Privacidade</a> do Symbio. <span className="text-red-500">*</span>
                        </div>
                    </label>
                     {errors.terms && <p className="mt-1 text-xs text-red-500 ml-7">{errors.terms}</p>}
                </div>

                <button
                    type="submit"
                    className="w-full flex justify-center py-3.5 px-4 border border-transparent rounded-lg shadow-sm text-sm font-bold text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-600 transition-all transform active:scale-[0.98] mt-4"
                >
                    Criar conta gratuita
                </button>
            </form>

            <div className="mt-6 text-center text-sm border-t border-gray-100 pt-6">
                <span className="text-gray-500">Já tem uma conta? </span>
                <button 
                    onClick={() => { onClose(); onSwitchToLogin(); }} 
                    className="font-medium text-blue-600 hover:text-blue-500 hover:underline"
                >
                    Fazer login
                </button>
            </div>
        </div>
      </div>
    </div>
  );
};

export default SignupModal;
