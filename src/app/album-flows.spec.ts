import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';

import { API_URL } from './api.config';
import { routes } from './app.routes';
import { authInterceptor } from './core/auth-interceptor';
import { Galeria } from './pages/galeria/galeria';
import { Login } from './pages/login/login';
import { AuthService } from './services/auth-service';

describe('Album authentication and gallery', () => {
  let http: HttpTestingController;

  beforeEach(() => {
    const storage = new Map<string, string>();
    vi.stubGlobal('localStorage', {
      getItem: (key: string) => storage.get(key) ?? null,
      setItem: (key: string, value: string) => storage.set(key, value),
      removeItem: (key: string) => storage.delete(key),
    });
    TestBed.configureTestingModule({
      providers: [
        provideRouter(routes),
        provideHttpClient(withInterceptors([authInterceptor])),
        provideHttpClientTesting(),
      ],
    });
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    http.verify();
  });

  it('redirects signed-out users away from the new photo route', async () => {
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/fotos/nueva', Login);

    expect(TestBed.inject(Router).url).toBe('/login');
  });

  it('signs in and stores the session after registration', () => {
    const auth = TestBed.inject(AuthService);
    const email = 'album@example.invalid';
    const password = crypto.randomUUID();
    const token = crypto.randomUUID();
    auth.registro('Example user', email, password).subscribe();

    const registro = http.expectOne({ method: 'POST', url: `${API_URL}/auth/registro` });
    expect(registro.request.body).toEqual({ nombre: 'Example user', email, password });
    http.expectNone(`${API_URL}/auth/login`);
    registro.flush({ id: 1 });

    const login = http.expectOne({ method: 'POST', url: `${API_URL}/auth/login` });
    expect(login.request.body).toEqual({ email, password });
    login.flush({ access_token: token });
    expect(auth.autenticado()).toBe(true);
    expect(localStorage.getItem('token')).toBe(token);
  });

  it('clears the session when a protected request rejects the bearer token', () => {
    const token = crypto.randomUUID();
    localStorage.setItem('token', token);
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    const perfilUrl = `${API_URL}/auth/perfil`;
    TestBed.inject(HttpClient).get(perfilUrl).subscribe({ error: () => undefined });

    const perfil = http.expectOne({ method: 'GET', url: perfilUrl });
    expect(perfil.request.headers.get('Authorization')).toBe(`Bearer ${token}`);
    perfil.flush(null, { status: 401, statusText: 'Unauthorized' });

    expect(localStorage.getItem('token')).toBeNull();
    expect(TestBed.inject(AuthService).autenticado()).toBe(false);
    expect(navigate).toHaveBeenCalledWith(['/login']);
  });

  it.each([
    [401, 'Unauthorized', 'Correo o contraseña incorrectos'],
    [503, 'Service Unavailable', 'No se pudo iniciar sesión'],
  ])('shows accurate login feedback for HTTP %i', async (status, statusText, mensaje) => {
    const harness = await RouterTestingHarness.create();
    const login = await harness.navigateByUrl('/login', Login);

    login.ingresar();
    http.expectOne({ method: 'POST', url: `${API_URL}/auth/login` })
      .flush(null, { status, statusText });
    harness.detectChanges();

    expect(harness.routeNativeElement?.querySelector('[role="alert"]')?.textContent)
      .toContain(mensaje);
    expect(TestBed.inject(AuthService).autenticado()).toBe(false);
  });

  it('shows a gallery error when loading photos fails', async () => {
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/', Galeria);
    const fotos = http.expectOne((peticion) => peticion.url === `${API_URL}/fotos`);
    expect(fotos.request.params.get('page')).toBe('1');
    fotos.flush(null, { status: 503, statusText: 'Service Unavailable' });
    harness.detectChanges();

    expect(harness.routeNativeElement?.textContent).toContain('No se pudieron cargar las fotos');
    expect(harness.routeNativeElement?.textContent).not.toContain('Cargando fotos');
  });
});
