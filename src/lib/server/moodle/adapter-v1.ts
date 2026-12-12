// Adaptador para la API clásica REST de Moodle
// Endpoint: POST /webservice/rest/server.php
//
// ─── Fase 3 ───────────────────────────────────────────────────────────────────
// Para migrar a la API REST v2 (OpenAPI), implementar IMoodleAdapter en
// adapter-v2.ts y cambiar la instancia en client.ts.
// La interfaz IMoodleAdapter garantiza compatibilidad sin tocar esta capa.

import type {
  IMoodleAdapter,
  MoodleSiteInfo,
  MoodleCourse,
  MoodleCategory,
  MoodleUser,
  MoodleUserGrades,
  MoodleSearchUsersResponse
} from './types.js';
import { normalizarItemCalificacion, type MoodleGradeItemRest } from './grade-items.js';
import { llamarMoodleRest } from './rest.js';

export class MoodleAdapterV1 implements IMoodleAdapter {
  private readonly endpoint: string;

  constructor(
    private readonly baseUrl: string,
    private readonly token: string,
    private readonly redirect: RequestRedirect = 'follow'
  ) {
    this.endpoint = `${baseUrl}/webservice/rest/server.php`;
  }

  private call<T>(wsfunction: string, params: Record<string, string | number> = {}): Promise<T> {
    return llamarMoodleRest<T>(this.endpoint, this.token, wsfunction, params, this.redirect);
  }

  async getSiteInfo(): Promise<MoodleSiteInfo> {
    return this.call<MoodleSiteInfo>('core_webservice_get_site_info');
  }

  async getCourses(): Promise<MoodleCourse[]> {
    // Sin parámetros devuelve todos los cursos accesibles por el token
    const result = await this.call<{ courses?: MoodleCourse[] } | MoodleCourse[]>('core_course_get_courses');
    // La API puede devolver el array directo o envuelto en { courses: [...] }
    if (Array.isArray(result)) return result;
    if (result && 'courses' in result && Array.isArray(result.courses)) return result.courses;
    return [];
  }

  async getCategories(): Promise<MoodleCategory[]> {
    // Sin parámetros devuelve todas las categorías accesibles por el token
    const result = await this.call<MoodleCategory[]>('core_course_get_categories');
    return Array.isArray(result) ? result : [];
  }

  async getEnrolledUsers(courseId: number): Promise<MoodleUser[]> {
    return this.call<MoodleUser[]>('core_enrol_get_enrolled_users', {
      courseid: courseId,
      'options[0][name]': 'onlyactive',
      'options[0][value]': 1
    });
  }

  async searchUsers(query: string): Promise<MoodleUser[]> {
    const result = await this.call<MoodleSearchUsersResponse>('core_user_get_users', {
      'criteria[0][key]': 'fullname',
      'criteria[0][value]': `%${query}%`
    });
    return result.users ?? [];
  }

  async getGradeItems(courseId: number, userId: number): Promise<MoodleUserGrades> {
    const [entry] = await this.getGradeItemsForCourse(courseId, [userId]);
    if (!entry) {
      throw new Error('Moodle no devolvió el informe del estudiante y curso solicitados.');
    }
    return entry;
  }

  // Con más de un ID usar únicamente para la matrícula completa ya autorizada.
  // Moodle acepta userid=0 (todo el curso) o un único ID, nunca una lista.
  async getGradeItemsForCourse(courseId: number, activeUserIds: number[]): Promise<MoodleUserGrades[]> {
    if (!activeUserIds.length) return [];
    if (![courseId, ...activeUserIds].every(id => Number.isSafeInteger(id) && id > 0)) {
      throw new Error('Identificador de curso o estudiante inválido.');
    }
    const allowed = new Set(activeUserIds);
    type Report = Omit<MoodleUserGrades, 'gradeitems'> & { courseid: number; gradeitems: MoodleGradeItemRest[] };
    const result = await this.call<{ usergrades: Report[] }>('gradereport_user_get_grade_items', {
      courseid: courseId,
      userid: allowed.size === 1 ? activeUserIds[0] : 0
    });

    // Descartar también informes ambiguos para poder reintentarlos por separado.
    const reports = new Map<number, MoodleUserGrades | null>();
    for (const entry of result.usergrades ?? []) {
      if (entry.courseid !== courseId || !allowed.has(entry.userid)) continue;
      reports.set(entry.userid, reports.has(entry.userid) || !Array.isArray(entry.gradeitems) ? null : {
        userid: entry.userid,
        userfullname: entry.userfullname,
        gradeitems: entry.gradeitems.map(normalizarItemCalificacion)
      });
    }
    return [...reports.values()].filter(entry => entry !== null);
  }
}
