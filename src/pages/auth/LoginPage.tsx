import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppSelector } from '@/redux/hooks';
import { useLoginMutation } from '@/redux/api/authApi';
import { useGetSettingsQuery } from '@/redux/api/settingApi';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { getDefaultRouteForPermissions } from '@/router/PermissionRoute';

const DEMO_ACCOUNTS = [
  { role: 'Admin', username: 'admin', password: '123456' },
  { role: 'Bán hàng', username: 'sale01', password: '123456' },
  { role: 'Kho', username: 'wh01', password: '123456' },
  { role: 'CSKH', username: 'cs01', password: '123456' },
] as const;

type DemoAccount = (typeof DEMO_ACCOUNTS)[number];

const SHARED_DEMO_PASSWORD = DEMO_ACCOUNTS.every(
  (acc) => acc.password === DEMO_ACCOUNTS[0].password
)
  ? DEMO_ACCOUNTS[0].password
  : null;

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [localError, setLocalError] = useState<string | null>(null);
  
  const navigate = useNavigate();
  const [login, { isLoading }] = useLoginMutation();
  const { error } = useAppSelector((state) => state.auth);
  const { data: settingsRes } = useGetSettingsQuery();
  
  const settings = settingsRes?.data || [];
  const storeNameSetting = settings.find((s: any) => s.settingKey === 'STORE_NAME');
  const logoTypeSetting = settings.find((s: any) => s.settingKey === 'STORE_LOGO_TYPE');
  const logoIconSetting = settings.find((s: any) => s.settingKey === 'STORE_LOGO_ICON');
  const logoImgSetting = settings.find((s: any) => s.settingKey === 'STORE_LOGO_IMAGE_URL');

  const dynamicStoreName = storeNameSetting?.settingValue || 'FASHION POS';
  const logoType = logoTypeSetting?.settingValue || 'icon';
  const logoIcon = logoIconSetting?.settingValue || 'checkroom';
  const logoImageUrl = logoImgSetting?.settingValue || '';

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError(null);
    try {
      const res = await login({ username: email, password }).unwrap();
      const userRole = res?.data?.user?.role;
      const userPermissions = res?.data?.user?.permissions || [];
      if (userRole || userPermissions.length > 0) {
        navigate(getDefaultRouteForPermissions(userPermissions, userRole));
      } else {
        navigate('/dashboard');
      }
    } catch (err: any) {
      setLocalError(err?.data?.message || 'Đăng nhập thất bại. Vui lòng kiểm tra lại tài khoản và mật khẩu.');
    }
  };

  const handleFillDemoAccount = (account: DemoAccount) => {
    setEmail(account.username);
    setPassword(account.password);
    setLocalError(null);
  };

  return (
    <div className="bg-surface text-on-surface antialiased min-h-screen flex flex-col selection:bg-primary-container selection:text-on-primary-container">
      <main className="flex-grow flex items-center justify-center p-margin-mobile md:p-margin-desktop">
        <div className="w-full max-w-[480px] bg-surface-container-lowest border border-outline/10 p-lg flex flex-col">
          {/* Header Section */}
          <div className="flex flex-col items-center mb-xl">
            {logoType === 'icon' && (
              <div className="h-12 w-12 bg-primary text-white rounded-xl flex items-center justify-center mb-md shadow-md">
                <span className="material-symbols-outlined text-2xl" style={{ fontVariationSettings: "'FILL' 1" }}>
                  {logoIcon}
                </span>
              </div>
            )}
            {logoType === 'image' && logoImageUrl && (
              <img src={logoImageUrl} alt="Logo" className="h-24 max-w-[300px] object-contain mb-md shrink-0 drop-shadow-sm" />
            )}
            <h1 className="font-display-lg text-2xl font-extrabold text-primary tracking-tight mb-xs text-center uppercase">{dynamicStoreName}</h1>
            <p className="font-body-sm text-body-sm text-on-surface-variant text-center uppercase tracking-widest">
              Quản lý cửa hàng cao cấp
            </p>
          </div>

          {/* Error Banner */}
          {(localError || error) && (
            <div className="mb-md p-sm bg-error-container/20 border border-error/50 text-error text-body-sm font-body-sm flex items-center gap-xs rounded">
              <span className="material-symbols-outlined text-[18px]">error</span>
              <span>{localError || error}</span>
            </div>
          )}

          {/* Form Section */}
          <form className="flex flex-col gap-md" onSubmit={handleLogin}>
            <Input
              id="email"
              label="Tài khoản / Email"
              type="text"
              placeholder="associate@sapo.vn"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={isLoading}
              className="rounded-none"
            />

            <div className="flex flex-col gap-1">
              <div className="flex justify-between items-center mb-1">
                <label className="font-label-caps text-label-caps text-on-surface" htmlFor="password">
                  Mật khẩu
                </label>
                <a className="font-label-caps text-label-caps text-secondary-container hover:opacity-80 transition-opacity" href="#">
                  Quên mật khẩu?
                </a>
              </div>
              <Input
                id="password"
                type="password"
                placeholder="••••••••"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={isLoading}
                className="rounded-none"
              />
            </div>

            <Button
              type="submit"
              variant="secondary"
              className="mt-sm w-full py-sm rounded-none bg-primary-container text-on-primary-container hover:bg-primary-container/90"
              isLoading={isLoading}
              rightIcon={!isLoading && <span className="material-symbols-outlined text-[18px]">arrow_forward</span>}
            >
              {isLoading ? 'Đang đăng nhập...' : 'Đăng nhập'}
            </Button>
          </form>

          {/* Demo Accounts Quick Fill */}
          <div className="mt-sm">
            <p className="mb-xs text-[12px] text-on-surface-variant text-center">
              Tài khoản demo
              {SHARED_DEMO_PASSWORD && (
                <>
                  {' '}
                  (MK: <strong className="font-mono font-semibold text-on-surface">{SHARED_DEMO_PASSWORD}</strong>)
                </>
              )}
              {' '}— bấm để điền nhanh:
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-xs">
              {DEMO_ACCOUNTS.map((account) => {
                const isSelected = email === account.username;
                return (
                  <button
                    key={account.username}
                    type="button"
                    onClick={() => handleFillDemoAccount(account)}
                    disabled={isLoading}
                    title={`${account.username} / ${account.password}`}
                    className={`px-xs py-1.5 border text-center transition-colors disabled:opacity-50 ${
                      isSelected
                        ? 'border-primary bg-primary-fixed/50 text-primary'
                        : 'border-outline-variant/60 bg-surface-container-low text-on-surface hover:border-primary/60 hover:text-primary'
                    }`}
                  >
                    <span className="block text-[11px] font-semibold leading-tight">{account.role}</span>
                    <span
                      className={`block text-[11px] font-mono leading-tight ${
                        isSelected ? 'text-primary/80' : 'text-on-surface-variant'
                      }`}
                    >
                      {account.username}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-lg pt-md border-t border-t-outline/10 text-center">
            <p className="font-body-sm text-body-sm text-on-surface-variant">
              Chỉ dành cho nhân viên nội bộ. <br />
              <a className="text-primary hover:underline underline-offset-4 decoration-1" href="#">
                Liên hệ hỗ trợ
              </a>
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
