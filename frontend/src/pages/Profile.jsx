import React, { useEffect, useState } from 'react';
import { Eye, EyeOff, Save, X, KeyRound, User as UserIcon } from 'lucide-react';
import Card, { CardContent, CardHeader } from '../components/ui/Card';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import { useAuth } from '../contexts/AuthContext';
import profileService from '../services/profileService';

const getApiErrorMessage = (err, fallback = 'Terjadi kesalahan.') => {
  const data = err?.response?.data;
  const status = err?.response?.status;
  const rawMessage = typeof data?.message === 'string' ? data.message : '';

  if (data?.errors && typeof data.errors === 'object') {
    const firstKey = Object.keys(data.errors)[0];
    const firstError = firstKey ? data.errors[firstKey] : null;
    let msg = '';
    if (Array.isArray(firstError) && firstError.length > 0) msg = String(firstError[0] || '');
    else if (typeof firstError === 'string') msg = firstError;

    if (msg) {
      // Normalisasi pesan umum agar lebih informatif dalam bahasa Indonesia.
      if (/has already been taken/i.test(msg)) return 'Email sudah terdaftar. Gunakan alamat email lain.';
      return msg;
    }
  }

  if (!err?.response) {
    return 'Tidak dapat terhubung ke server. Layanan sedang mengalami gangguan atau koneksi jaringan bermasalah.';
  }

  if (status === 401) {
    return 'Sesi Anda telah berakhir atau tidak valid. Silakan login kembali.';
  }

  if (status === 422) {
    return rawMessage || 'Data yang dimasukkan tidak valid. Periksa kembali isian Anda.';
  }

  const technicalPattern = /(sqlstate|pdoexception|connection refused|actively refused|no connection could be made|database|sql|exception|stack trace|syntax error)/i;
  if (status >= 500 || technicalPattern.test(rawMessage) || technicalPattern.test(String(err?.message || ''))) {
    return 'Layanan sedang mengalami gangguan. Silakan coba beberapa saat lagi.';
  }

  if (rawMessage && !technicalPattern.test(rawMessage)) {
    return rawMessage;
  }

  return fallback;
};

const getRoleLabel = (role) => {
  if (role === 'admin') return 'Administrator';
  if (role === 'worker') return 'Worker';
  if (role === 'qc') return 'Quality Control (QC)';
  return role || '-';
};

export const Profile = () => {
  const { user: authUser, refreshUser } = useAuth();

  const [profile, setProfile] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  const [isEditing, setIsEditing] = useState(false);
  const [profileForm, setProfileForm] = useState({ name: '', email: '', phone: '' });
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileError, setProfileError] = useState('');
  const [profileSuccess, setProfileSuccess] = useState('');

  const [passwordForm, setPasswordForm] = useState({
    current_password: '',
    password: '',
    password_confirmation: '',
  });
  const [showPassword, setShowPassword] = useState({
    current: false,
    next: false,
    confirm: false,
  });
  const [passwordSaving, setPasswordSaving] = useState(false);
  const [passwordError, setPasswordError] = useState('');
  const [passwordSuccess, setPasswordSuccess] = useState('');

  useEffect(() => {
    let mounted = true;

    const fetchProfile = async () => {
      setIsLoading(true);
      setLoadError('');
      try {
        const data = await profileService.getProfile();
        if (!mounted) return;
        const u = data?.user || null;
        setProfile(u);
        setProfileForm({
          name: u?.name || '',
          email: u?.email || '',
          phone: u?.phone || '',
        });
      } catch (err) {
        if (!mounted) return;
        setLoadError(getApiErrorMessage(err, 'Gagal memuat data profil.'));
      } finally {
        if (mounted) setIsLoading(false);
      }
    };

    fetchProfile();
    return () => {
      mounted = false;
    };
  }, []);

  const handleEdit = () => {
    setProfileError('');
    setProfileSuccess('');
    setProfileForm({
      name: profile?.name || '',
      email: profile?.email || '',
      phone: profile?.phone || '',
    });
    setIsEditing(true);
  };

  const handleCancelEdit = () => {
    setProfileError('');
    setProfileForm({
      name: profile?.name || '',
      email: profile?.email || '',
      phone: profile?.phone || '',
    });
    setIsEditing(false);
  };

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    setProfileError('');
    setProfileSuccess('');

    if (!profileForm.name.trim()) {
      setProfileError('Nama lengkap wajib diisi.');
      return;
    }
    if (!profileForm.email.trim()) {
      setProfileError('Email wajib diisi.');
      return;
    }

    setProfileSaving(true);
    try {
      const data = await profileService.updateProfile({
        name: profileForm.name.trim(),
        email: profileForm.email.trim(),
        phone: profileForm.phone?.trim() || '',
      });
      const updatedUser = data?.user || profile;
      setProfile(updatedUser);
      setProfileForm({
        name: updatedUser?.name || '',
        email: updatedUser?.email || '',
        phone: updatedUser?.phone || '',
      });
      setProfileSuccess(data?.message || 'Profil berhasil diperbarui.');
      setIsEditing(false);
      try {
        await refreshUser();
      } catch {
        // Abaikan kegagalan refresh; data profil lokal sudah diperbarui.
      }
    } catch (err) {
      setProfileError(getApiErrorMessage(err, 'Gagal memperbarui profil.'));
    } finally {
      setProfileSaving(false);
    }
  };

  const resetPasswordForm = () => {
    setPasswordForm({ current_password: '', password: '', password_confirmation: '' });
    setPasswordError('');
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    setPasswordError('');
    setPasswordSuccess('');

    if (!passwordForm.current_password || !passwordForm.password || !passwordForm.password_confirmation) {
      setPasswordError('Semua field password wajib diisi.');
      return;
    }
    if (passwordForm.password.length < 6) {
      setPasswordError('Password baru minimal 6 karakter.');
      return;
    }
    if (passwordForm.password !== passwordForm.password_confirmation) {
      setPasswordError('Konfirmasi password baru tidak sama.');
      return;
    }

    setPasswordSaving(true);
    try {
      const data = await profileService.updatePassword({
        current_password: passwordForm.current_password,
        password: passwordForm.password,
        password_confirmation: passwordForm.password_confirmation,
      });
      setPasswordSuccess(data?.message || 'Password berhasil diubah.');
      setPasswordForm({ current_password: '', password: '', password_confirmation: '' });
    } catch (err) {
      setPasswordError(getApiErrorMessage(err, 'Gagal mengubah password.'));
    } finally {
      setPasswordSaving(false);
    }
  };

  const displayUser = profile || authUser;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-16">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-3 border-blue-600 border-t-transparent rounded-full animate-spin" />
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Memuat Profil...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold tracking-tight text-slate-900">Profil Saya</h1>
        <p className="text-xs text-slate-500 mt-1">Lihat dan kelola informasi akun Anda</p>
      </div>

      {loadError && (
        <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs">
          {loadError}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        {/* Informasi Profil */}
        <Card>
          <CardHeader
            title="Informasi Profil"
            subtitle="Data akun pengguna yang sedang login"
            action={
              !isEditing && !loadError ? (
                <Button size="sm" variant="outline" onClick={handleEdit}>
                  Edit Profile
                </Button>
              ) : null
            }
          />
          <CardContent>
            {profileSuccess && (
              <div className="mb-4 p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs">
                {profileSuccess}
              </div>
            )}
            {profileError && (
              <div className="mb-4 p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-xs">
                {profileError}
              </div>
            )}

            {!isEditing ? (
              <div className="space-y-5">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 rounded-full bg-blue-600 text-white font-bold text-lg flex items-center justify-center">
                    {displayUser?.name?.charAt(0) || 'U'}
                  </div>
                  <div>
                    <p className="text-base font-semibold text-slate-900">{displayUser?.name || '-'}</p>
                    <p className="text-xs text-slate-500">{displayUser?.email || '-'}</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-1">Nama Lengkap</p>
                    <p className="text-slate-800 font-medium">{displayUser?.name || '-'}</p>
                  </div>
                  <div>
                    <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-1">Email</p>
                    <p className="text-slate-800 font-medium break-all">{displayUser?.email || '-'}</p>
                  </div>
                  <div>
                    <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-1">No. Telepon</p>
                    <p className="text-slate-800 font-medium">{displayUser?.phone || '-'}</p>
                  </div>
                  <div>
                    <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-1">Role / Hak Akses</p>
                    <span className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-medium bg-slate-100 text-slate-700 border border-slate-200 capitalize">
                      {getRoleLabel(displayUser?.role)}
                    </span>
                  </div>
                </div>
              </div>
            ) : (
              <form onSubmit={handleProfileSubmit} className="space-y-4">
                <Input
                  label="Nama Lengkap"
                  value={profileForm.name}
                  onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                  placeholder="Nama lengkap"
                  required
                  leftIcon={<UserIcon className="w-4 h-4" />}
                />
                <Input
                  label="Email"
                  type="email"
                  value={profileForm.email}
                  onChange={(e) => setProfileForm({ ...profileForm, email: e.target.value })}
                  placeholder="nama@elmech.co.id"
                  required
                />
                <Input
                  label="No. Telepon"
                  value={profileForm.phone}
                  onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                  placeholder="081234567890"
                />
                <div>
                  <p className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">Role / Hak Akses</p>
                  <div className="px-3.5 py-2.5 rounded-lg border border-slate-200 bg-slate-50 text-sm text-slate-700">
                    {getRoleLabel(displayUser?.role)}
                  </div>
                  <p className="mt-1.5 text-xs text-slate-500">Role tidak dapat diubah melalui halaman profil.</p>
                </div>

                <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                  <Button type="button" variant="outline" onClick={handleCancelEdit} leftIcon={<X className="w-4 h-4" />}>
                    Batal
                  </Button>
                  <Button type="submit" variant="accent" isLoading={profileSaving} leftIcon={<Save className="w-4 h-4" />}>
                    Simpan Perubahan
                  </Button>
                </div>
              </form>
            )}
          </CardContent>
        </Card>

        {/* Ubah Password */}
        <Card>
          <CardHeader
            title="Ubah Password"
            subtitle="Perbarui kata sandi akun Anda"
          />
          <CardContent>
            {passwordSuccess && (
              <div className="mb-4 p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs">
                {passwordSuccess}
              </div>
            )}
            {passwordError && (
              <div className="mb-4 p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-xs">
                {passwordError}
              </div>
            )}

            <form onSubmit={handlePasswordSubmit} className="space-y-4">
              <Input
                label="Password Lama"
                type={showPassword.current ? 'text' : 'password'}
                value={passwordForm.current_password}
                onChange={(e) => setPasswordForm({ ...passwordForm, current_password: e.target.value })}
                placeholder="Masukkan password lama"
                required
                leftIcon={<KeyRound className="w-4 h-4" />}
                rightIcon={
                  <button
                    type="button"
                    onClick={() => setShowPassword({ ...showPassword, current: !showPassword.current })}
                    className="text-slate-400 hover:text-slate-600"
                    tabIndex={-1}
                  >
                    {showPassword.current ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                }
              />
              <Input
                label="Password Baru"
                type={showPassword.next ? 'text' : 'password'}
                value={passwordForm.password}
                onChange={(e) => setPasswordForm({ ...passwordForm, password: e.target.value })}
                placeholder="Minimal 6 karakter"
                required
                leftIcon={<KeyRound className="w-4 h-4" />}
                rightIcon={
                  <button
                    type="button"
                    onClick={() => setShowPassword({ ...showPassword, next: !showPassword.next })}
                    className="text-slate-400 hover:text-slate-600"
                    tabIndex={-1}
                  >
                    {showPassword.next ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                }
              />
              <Input
                label="Konfirmasi Password Baru"
                type={showPassword.confirm ? 'text' : 'password'}
                value={passwordForm.password_confirmation}
                onChange={(e) => setPasswordForm({ ...passwordForm, password_confirmation: e.target.value })}
                placeholder="Ulangi password baru"
                required
                leftIcon={<KeyRound className="w-4 h-4" />}
                rightIcon={
                  <button
                    type="button"
                    onClick={() => setShowPassword({ ...showPassword, confirm: !showPassword.confirm })}
                    className="text-slate-400 hover:text-slate-600"
                    tabIndex={-1}
                  >
                    {showPassword.confirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                }
              />

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                <Button type="button" variant="outline" onClick={resetPasswordForm}>
                  Reset Form
                </Button>
                <Button type="submit" variant="accent" isLoading={passwordSaving} leftIcon={<Save className="w-4 h-4" />}>
                  Simpan Password
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Profile;
