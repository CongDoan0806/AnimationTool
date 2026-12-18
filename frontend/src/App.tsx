import React, { useState, useEffect } from 'react';

const API_BASE = '/api';

type Lang = 'vi' | 'en';

type Project = {
  id: string;
  name: string;
  description: string;
  story_idea: string;
  style: string;
  duration: number;
  resolution: string;
  frame_rate: number;
  language: string;
  tone: string;
  audience: string;
  characters_count?: number;
  dialogue_requirements?: string;
  music_requirements?: string;
  created_at: string;
  updated_at: string;
};

type Character = {
  id: string;
  project_id: string;
  name: string;
  species?: string;
  age_category?: string;
  personality?: string;
  role?: string;
  body_proportions?: string;
  main_colors?: string;
  clothing?: string;
  accessories?: string;
  voice_profile?: string;
  animation_profile?: string;
  design_references?: string;
  approved: number;
  created_at: string;
};

type Story = {
  id: string;
  project_id: string;
  title: string;
  synopsis: string;
  genre: string;
  theme: string;
  setting: string;
  characters: string;
  beginning: string;
  conflict: string;
  development: string;
  climax: string;
  ending: string;
  narration: string;
  emotional_beats: string;
  raw_json: string;
  validated: number;
  created_at: string;
};

type Scene = {
  id: string;
  story_id: string;
  scene_id: string;
  title: string;
  location: string;
  time_of_day: string;
  characters_present: string;
  duration: number;
  camera_framing: string;
  camera_movement: string;
  character_actions: string;
  facial_expressions: string;
  dialogue: string;
  audio_requirements: string;
  transition: string;
  background_requirements: string;
  created_at: string;
};

type Shot = {
  id: string;
  scene_id: string;
  shot_id: string;
  visual_description: string;
  character_positions: string;
  camera_angle: string;
  camera_distance: string;
  camera_movement: string;
  background: string;
  character_expressions: string;
  character_actions: string;
  estimated_duration: number;
  created_at: string;
};

type RenderJob = {
  id: string;
  project_id: string;
  scene_id: string | null;
  status: string;
  progress: number;
  start_time: string | null;
  end_time: string | null;
  error_log: string | null;
  output_file: string | null;
  created_at: string;
};

type AIConfig = {
  id: string;
  gateway_url: string;
  provider: string;
  model: string;
  timeout: number;
  retry_count: number;
  fallback_model: string;
  request_limits: string;
  created_at: string;
};

function t(key: string, lang: Lang) {
  const map: Record<string, Record<'vi' | 'en', string>> = {
    app_title: { vi: 'AI Cartoon Studio', en: 'AI Cartoon Studio' },
    nav_dashboard: { vi: 'Bảng điều khiển', en: 'Dashboard' },
    nav_new_project: { vi: 'Dự án mới', en: 'New Project' },
    nav_story: { vi: 'Tạo kịch bản', en: 'Story Generator' },
    nav_character_studio: { vi: 'Phòng studio nhân vật', en: 'Character Studio' },
    nav_character_library: { vi: 'Thư viện nhân vật', en: 'Character Library' },
    nav_storyboard: { vi: 'Storyboard', en: 'Storyboard' },
    nav_scene_editor: { vi: 'Trình chỉnh sửa cảnh', en: 'Scene Editor' },
    nav_animation_editor: { vi: 'Trình chỉnh sửa hoạt ảnh', en: 'Animation Editor' },
    nav_voice_audio: { vi: 'Giọng nói và âm thanh', en: 'Voice & Audio' },
    nav_render_queue: { vi: 'Hàng đợi xuất video', en: 'Render Queue' },
    nav_video_preview: { vi: 'Xem trước video', en: 'Video Preview' },
    nav_asset_library: { vi: 'Thư viện tài nguyên', en: 'Asset Library' },
    nav_ai_settings: { vi: 'Cài đặt AI', en: 'AI Settings' },
    nav_app_settings: { vi: 'Cài đặt ứng dụng', en: 'App Settings' },
    lang_vi: { vi: 'Tiếng Việt', en: 'Tiếng Việt' },
    lang_en: { vi: 'Tiếng Anh', en: 'English' },
    dashboard: { vi: 'Bảng điều khiển', en: 'Dashboard' },
    recent_projects: { vi: 'Dự án gần đây', en: 'Recent Projects' },
    total_projects: { vi: 'Tổng dự án', en: 'Total Projects' },
    completed_videos: { vi: 'Video hoàn thành', en: 'Completed Videos' },
    active_rendering: { vi: 'Tác vụ xuất đang chạy', en: 'Active Rendering Tasks' },
    failed_tasks: { vi: 'Tác vụ thất bại', en: 'Failed Tasks' },
    character_library: { vi: 'Thư viện nhân vật', en: 'Character Library' },
    recent_activity: { vi: 'Hoạt động gần đây', en: 'Recent Activity' },
    quick_create: { vi: 'Tạo dự án mới nhanh', en: 'Quick Create Project' },
    create_project: { vi: 'Tạo dự án', en: 'Create Project' },
    project_name: { vi: 'Tên dự án', en: 'Project Name' },
    story_idea: { vi: 'Ý tưởng câu chuyện', en: 'Story Idea' },
    video_style: { vi: 'Phong cách video', en: 'Video Style' },
    duration: { vi: 'Thời lượng', en: 'Duration' },
    resolution: { vi: 'Độ phân giải', en: 'Resolution' },
    frame_rate: { vi: 'Khung hình trên giây', en: 'Frame Rate' },
    language: { vi: 'Ngôn ngữ', en: 'Language' },
    tone: { vi: 'Giọng điệu', en: 'Tone' },
    audience: { vi: 'Đối tượng khán giả', en: 'Audience' },
    characters_count: { vi: 'Số nhân vật', en: 'Number of Characters' },
    narrative_tone: { vi: 'Giọng điệu kể chuyện', en: 'Narrative Tone' },
    dialogue_requirements: { vi: 'Yêu cầu đối thoại', en: 'Dialogue Requirements' },
    music_requirements: { vi: 'Yêu cầu âm nhạc', en: 'Music Requirements' },
    save: { vi: 'Lưu', en: 'Save' },
    cancel: { vi: 'Hủy', en: 'Cancel' },
    generate: { vi: 'Tạo', en: 'Generate' },
    edit: { vi: 'Chỉnh sửa', en: 'Edit' },
    delete: { vi: 'Xóa', en: 'Delete' },
    back: { vi: 'Quay lại', en: 'Back' },
    next: { vi: 'Tiếp theo', en: 'Next' },
    finish: { vi: 'Hoàn tất', en: 'Finish' },
    loading: { vi: 'Đang tải...', en: 'Loading...' },
    success: { vi: 'Thành công', en: 'Success' },
    error: { vi: 'Lỗi', en: 'Error' },
    settings: { vi: 'Cài đặt', en: 'Settings' },
    connected: { vi: 'Đã kết nối', en: 'Connected' },
    disconnected: { vi: 'Chưa kết nối', en: 'Disconnected' },
    test_connection: { vi: 'Kiểm tra kết nối', en: 'Test Connection' },
    gateway_url: { vi: 'URL cổng thông tin', en: 'Gateway URL' },
    api_key: { vi: 'Khóa API', en: 'API Key' },
    provider: { vi: 'Nhà cung cấp', en: 'Provider' },
    model: { vi: 'Mô hình', en: 'Model' },
    timeout: { vi: 'Thời gian chờ', en: 'Timeout' },
    retry_count: { vi: 'Số lần thử lại', en: 'Retry Count' },
    fallback_model: { vi: 'Mô hình dự phòng', en: 'Fallback Model' },
    mock_mode: { vi: 'Chế độ mô phỏng (không có API key)', en: 'Mock mode (no API key)' },
    ai_settings_notice: { vi: 'API key không được lưu vào mã trình duyệt.', en: 'API keys are never stored in frontend code.' },
    no_projects: { vi: 'Chưa có dự án. Hãy tạo dự án đầu tiên.', en: 'No projects yet. Create your first project.' },
    create_first_project: { vi: 'Tạo dự án đầu tiên', en: 'Create first project' },
    story_generation: { vi: 'Tạo kịch bản', en: 'Story Generation' },
    generate_story: { vi: 'Tạo kịch bản từ ý tưởng', en: 'Generate Story from Idea' },
    characters: { vi: 'Nhân vật', en: 'Characters' },
    scenes: { vi: 'Cảnh', en: 'Scenes' },
    storyboard: { vi: 'Storyboard', en: 'Storyboard' },
    shots: { vi: 'Khung hình', en: 'Shots' },
    render: { vi: 'Xuất video', en: 'Render' },
    preview: { vi: 'Xem trước', en: 'Preview' },
    export: { vi: 'Xuất ra', en: 'Export' },
    mp4: { vi: 'MP4', en: 'MP4' },
    video_preview: { vi: 'Xem trước video', en: 'Video Preview' },
    animation_preview: { vi: 'Xem trước hoạt ảnh', en: 'Animation Preview' },
    expression: { vi: 'Biểu cảm', en: 'Expression' },
    mouth_shape: { vi: 'Hình dạng miệng', en: 'Mouth Shape' },
    walking: { vi: 'Đi bộ', en: 'Walking' },
    talking: { vi: 'Nói chuyện', en: 'Talking' },
    jumping: { vi: 'Nhảy', en: 'Jumping' },
    idle: { vi: 'Dừng', en: 'Idle' },
    actions: { vi: 'Hành động', en: 'Actions' },
    idle_action: { vi: 'Dừng', en: 'Idle' },
    walk_action: { vi: 'Đi bộ', en: 'Walk' },
    run_action: { vi: 'Chạy', en: 'Run' },
    jump_action: { vi: 'Nhảy', en: 'Jump' },
    wave_action: { vi: 'Chào tay', en: 'Wave' },
    sit_action: { vi: 'Ngồi', en: 'Sit' },
    stand_action: { vi: 'Đứng', en: 'Stand' },
    talk_action: { vi: 'Nói', en: 'Talk' },
    laugh_action: { vi: 'Cười', en: 'Laugh' },
    point_action: { vi: 'Chỉ', en: 'Point' },
    dance_action: { vi: 'Nhảy múa', en: 'Dance' },
    neutral: { vi: 'Bình thường', en: 'Neutral' },
    happy: { vi: 'Vui vẻ', en: 'Happy' },
    sad: { vi: 'Buồn', en: 'Sad' },
    angry: { vi: 'Tức giận', en: 'Angry' },
    surprised: { vi: 'Ngạc nhiên', en: 'Surprised' },
    scared: { vi: 'Sợ hãi', en: 'Scared' },
    confused: { vi: 'Bối rối', en: 'Confused' },
    excited: { vi: 'Hứng thú', en: 'Excited' },
    laughing: { vi: 'Cười lớn', en: 'Laughing' },
    crying: { vi: 'Khóc', en: 'Crying' },
    thinking: { vi: 'Suy nghĩ', en: 'Thinking' },
    rest: { vi: 'Nghiêng', en: 'Rest' },
    open: { vi: 'Mở', en: 'Open' },
    wide: { vi: 'Mở rộng', en: 'Wide' },
    closed: { vi: 'Đóng', en: 'Closed' },
    smile: { vi: 'Cười', en: 'Smile' },
    round: { vi: 'Tròn', en: 'Round' },
    teeth: { vi: 'Răng', en: 'Teeth' },
    audio_timeline: { vi: 'Trình thời gian âm thanh', en: 'Audio Timeline' },
    background_music: { vi: 'Âm nhạc nền', en: 'Background Music' },
    sound_effects: { vi: 'Âm thanh hiệu ứng', en: 'Sound Effects' },
    volume: { vi: 'Âm lượng', en: 'Volume' },
    fade_in: { vi: 'Hiện dần', en: 'Fade In' },
    fade_out: { vi: 'Mất dần', en: 'Fade Out' },
    render_queue: { vi: 'Hàng đợi xuất video', en: 'Render Queue' },
    render_sample_scene: { vi: 'Render cảnh mẫu', en: 'Render sample scene' },
    retry_render: { vi: 'Thử lại', en: 'Retry' },
    renderer_pipeline: { vi: 'Renderer: SVG → Edge headless → FFmpeg (H.264)', en: 'Renderer: SVG → Edge headless → FFmpeg (H.264)' },
    sample_render_note: { vi: 'Cảnh mẫu 5 giây, 1280×720, 24 FPS; chưa có âm thanh.', en: '5-second sample scene, 1280×720, 24 FPS; no audio.' },
    job_id: { vi: 'Mã công việc', en: 'Job ID' },
    status: { vi: 'Trạng thái', en: 'Status' },
    progress: { vi: 'Tiến độ', en: 'Progress' },
    pending: { vi: 'Đang chờ', en: 'Pending' },
    preparing: { vi: 'Đang chuẩn bị', en: 'Preparing' },
    rendering: { vi: 'Đang xuất', en: 'Rendering' },
    running: { vi: 'Đang chạy', en: 'Running' },
    processing_audio: { vi: 'Đang xử lý âm thanh', en: 'Processing Audio' },
    encoding: { vi: 'Đang mã hóa', en: 'Encoding' },
    completed: { vi: 'Hoàn thành', en: 'Completed' },
    failed: { vi: 'Thất bại', en: 'Failed' },
    cancelled: { vi: 'Đã hủy', en: 'Cancelled' },
    quality_control: { vi: 'Kiểm tra chất lượng', en: 'Quality Control' },
    production_report: { vi: 'Báo cáo sản xuất', en: 'Production Report' },
    ffprobe_validation: { vi: 'Xác thực FFprobe', en: 'FFprobe Validation' },
    backup: { vi: 'Sao lưu', en: 'Backup' },
    import: { vi: 'Nhập', en: 'Import' },
    export_project: { vi: 'Xuất dự án', en: 'Export Project' },
    undo: { vi: 'Hoàn tác', en: 'Undo' },
    redo: { vi: 'Làm lại', en: 'Redo' },
    autosave: { vi: 'Tự động lưu', en: 'Autosave' },
    save_project: { vi: 'Lưu dự án', en: 'Save Project' },
    project_settings: { vi: 'Cài đặt dự án', en: 'Project Settings' },
    theme: { vi: 'Chủ đề', en: 'Theme' },
    dark_mode: { vi: 'Chế độ tối', en: 'Dark Mode' },
    light_mode: { vi: 'Chế độ sáng', en: 'Light Mode' },
    view: { vi: 'Xem', en: 'View' },
    add: { vi: 'Thêm', en: 'Add' },
    remove: { vi: 'Loại bỏ', en: 'Remove' },
    rearrange: { vi: 'Sắp xếp lại', en: 'Rearrange' },
    duration_seconds: { vi: 'Thời lượng (giây)', en: 'Duration (seconds)' },
    camera_angle: { vi: 'Góc quay', en: 'Camera Angle' },
    camera_distance: { vi: 'Khoảng cách quay', en: 'Camera Distance' },
    camera_movement: { vi: 'Chuyển động máy quay', en: 'Camera Movement' },
    background: { vi: 'Nền', en: 'Background' },
    visual_description: { vi: 'Mô tả hình ảnh', en: 'Visual Description' },
    estimated_duration: { vi: 'Thời lượng ước tính', en: 'Estimated Duration' },
    location: { vi: 'Vị trí', en: 'Location' },
    time_of_day: { vi: 'Thời gian trong ngày', en: 'Time of Day' },
    characters_present: { vi: 'Nhân vật hiện diện', en: 'Characters Present' },
    camera_framing: { vi: 'Khung hình', en: 'Camera Framing' },
    character_actions: { vi: 'Hành động nhân vật', en: 'Character Actions' },
    facial_expressions: { vi: 'Biểu cảm khuôn mặt', en: 'Facial Expressions' },
    dialogue: { vi: 'Đối thoại', en: 'Dialogue' },
    audio_requirements: { vi: 'Yêu cầu âm thanh', en: 'Audio Requirements' },
    transition: { vi: 'Chuyển cảnh', en: 'Transition' },
    background_requirements: { vi: 'Yêu cầu nền', en: 'Background Requirements' },
    title: { vi: 'Tiêu đề', en: 'Title' },
    synopsis: { vi: 'Tóm tắt', en: 'Synopsis' },
    genre: { vi: 'Thể loại', en: 'Genre' },
    setting: { vi: 'Bối cảnh', en: 'Setting' },
    beginning: { vi: 'Khởi đầu', en: 'Beginning' },
    conflict: { vi: 'Xung đột', en: 'Conflict' },
    development: { vi: 'Phát triển', en: 'Development' },
    climax: { vi: 'Điểm cao', en: 'Climax' },
    ending: { vi: 'Kết thúc', en: 'Ending' },
    narration: { vi: 'Lời đọc', en: 'Narration' },
    emotional_beats: { vi: 'Điểm cảm xúc', en: 'Emotional Beats' },
    ai_provider_settings: { vi: 'Cài đặt nhà cung cấp AI', en: 'AI Provider Settings' },
    connection_status: { vi: 'Trạng thái kết nối', en: 'Connection Status' },
    model_discovery: { vi: 'Khám phá mô hình', en: 'Model Discovery' },
    request_logging: { vi: 'Ghi nhật ký yêu cầu', en: 'Request Logging' },
    error_logging: { vi: 'Ghi nhật ký lỗi', en: 'Error Logging' },
    retry_logic: { vi: 'Xử lý thử lại', en: 'Retry Logic' },
    fallback_routing: { vi: 'Chuyển hướng dự phòng', en: 'Fallback Routing' },
    usage_tracking: { vi: 'Theo dõi sử dụng', en: 'Usage Tracking' },
    env_file: { vi: 'Tệp .env', en: '.env File' },
    never_store_keys: { vi: 'Không bao giờ lưu khóa API vào mã giao diện', en: 'Never store API keys in frontend code' },
    localhost_only: { vi: 'Chỉ kết nối cục bộ (localhost)', en: 'Localhost binding only' },
    install_dependencies: { vi: 'Cài đặt phụ thuộc', en: 'Install Dependencies' },
    node_version: { vi: 'Phiên bản Node.js', en: 'Node.js Version' },
    python_version: { vi: 'Phiên bản Python', en: 'Python Version' },
    ffmpeg_installed: { vi: 'FFmpeg đã cài đặt', en: 'FFmpeg Installed' },
    blender_installed: { vi: 'Blender đã cài đặt', en: 'Blender Installed' },
    blender_not_installed: { vi: 'Blender chưa cài đặt (tùy chọn)', en: 'Blender Not Installed (optional)' },
    environment_report: { vi: 'Báo cáo môi trường', en: 'Environment Report' },
    dependency_status: { vi: 'Trạng thái phụ thuộc', en: 'Dependency Status' },
    installing: { vi: 'Đang cài đặt...', en: 'Installing...' },
    installed: { vi: 'Đã cài đặt', en: 'Installed' },
    not_installed: { vi: 'Chưa cài đặt', en: 'Not Installed' },
  };
  return map[key]?.[lang] ?? key;
}

const NAV_ITEMS = [
  { id: 'dashboard', labelKey: 'nav_dashboard', icon: 'LayoutDashboard' },
  { id: 'new-project', labelKey: 'nav_new_project', icon: 'Plus' },
  { id: 'story', labelKey: 'nav_story', icon: 'FileText' },
  { id: 'character-studio', labelKey: 'nav_character_studio', icon: 'User' },
  { id: 'character-library', labelKey: 'nav_character_library', icon: 'Users' },
  { id: 'storyboard', labelKey: 'nav_storyboard', icon: 'LayoutGrid' },
  { id: 'scene-editor', labelKey: 'nav_scene_editor', icon: 'Edit' },
  { id: 'animation-editor', labelKey: 'nav_animation_editor', icon: 'Play' },
  { id: 'voice-audio', labelKey: 'nav_voice_audio', icon: 'Mic' },
  { id: 'render-queue', labelKey: 'nav_render_queue', icon: 'Film' },
  { id: 'video-preview', labelKey: 'nav_video_preview', icon: 'Video' },
  { id: 'asset-library', labelKey: 'nav_asset_library', icon: 'Folder' },
  { id: 'ai-settings', labelKey: 'nav_ai_settings', icon: 'Settings' },
  { id: 'app-settings', labelKey: 'nav_app_settings', icon: 'Sliders' },
] as const;

async function apiRequest<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE}${path}`, init);
  const body = await response.text();
  const data = body ? JSON.parse(body) : null;
  if (!response.ok) {
    throw new Error(data?.error || response.statusText);
  }
  return data as T;
}

export default function App() {
  const [lang, setLang] = useState<Lang>('vi');
  const [view, setView] = useState<string>('dashboard');

  const [projects, setProjects] = useState<Project[]>([]);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [characters, setCharacters] = useState<Character[]>([]);
  const [selectedStory, setSelectedStory] = useState<Story | null>(null);
  const [scenes, setScenes] = useState<Scene[]>([]);
  const [shots, setShots] = useState<Shot[]>([]);
  const [renderJobs, setRenderJobs] = useState<RenderJob[]>([]);
  const [aiConfig, setAIConfig] = useState<AIConfig | null>(null);
  const [statusMsg, setStatusMsg] = useState<string>('');

  const T = (key: string) => t(key, lang);

  useEffect(() => {
    fetchProjects();
    fetchAIConfig();
    fetchRenderJobs();
  }, []);

  async function fetchProjects() {
    try {
      setProjects(await apiRequest<Project[]>('/projects'));
    } catch (e) {
      setStatusMsg('Không thể tải dự án: ' + (e as Error).message);
    }
  }

  async function fetchAIConfig() {
    try {
      setAIConfig(await apiRequest<AIConfig | null>('/ai-config'));
    } catch (e) {
      setStatusMsg('Không thể tải cài đặt AI: ' + (e as Error).message);
    }
  }

  async function fetchRenderJobs() {
    try {
      setRenderJobs(await apiRequest<RenderJob[]>('/render-jobs'));
    } catch (e) {
      setStatusMsg('Không thể tải hàng đợi xuất: ' + (e as Error).message);
    }
  }

  async function selectProject(project: Project) {
    setSelectedProject(project);
    setView('story');
    try {
      const [projectCharacters, allStories, allJobs] = await Promise.all([
        apiRequest<Character[]>(`/projects/${project.id}/characters`),
        apiRequest<Story[]>('/stories'),
        apiRequest<RenderJob[]>('/render-jobs'),
      ]);
      const projectStories = allStories.filter(story => story.project_id === project.id);
      setCharacters(projectCharacters);
      setRenderJobs(allJobs);
      const latestStory = projectStories[0] || null;
      setSelectedStory(latestStory);
      const projectScenes = latestStory ? await apiRequest<Scene[]>(`/stories/${latestStory.id}/scenes`) : [];
      setScenes(projectScenes);
      const sceneShots = await Promise.all(projectScenes.map(scene => apiRequest<Shot[]>(`/scenes/${scene.id}/shots`)));
      setShots(sceneShots.flat());
      setStatusMsg('');
    } catch (e) {
      setStatusMsg('Không thể mở dự án: ' + (e as Error).message);
    }
  }

  async function createProject(p: Partial<Project>) {
    try {
      const data = await apiRequest<Project>('/projects', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(p),
      });
      await fetchProjects();
      await selectProject(data);
    } catch (e) {
      setStatusMsg('Không thể tạo dự án: ' + (e as Error).message);
    }
  }

  async function addCharacter(c: Partial<Character>) {
    if (!selectedProject) return;
    try {
      const data = await apiRequest<Character>(`/projects/${selectedProject.id}/characters`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(c),
      });
      setCharacters(current => [...current, data]);
      setView('character-library');
    } catch (e) {
      setStatusMsg('Không thể lưu nhân vật: ' + (e as Error).message);
    }
  }

  async function removeCharacter(characterId: string) {
    try {
      await apiRequest<void>(`/characters/${characterId}`, { method: 'DELETE' });
      setCharacters(current => current.filter(character => character.id !== characterId));
    } catch (e) {
      setStatusMsg('Không thể xóa nhân vật: ' + (e as Error).message);
    }
  }

  async function createStory(s: Partial<Story>): Promise<Story | null> {
    try {
      const data = await apiRequest<Story>('/stories', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(s),
      });
      setSelectedStory(data);
      setScenes([]);
      return data;
    } catch (e) {
      setStatusMsg('Không thể lưu kịch bản: ' + (e as Error).message);
      return null;
    }
  }

  async function addScene(s: Partial<Scene>) {
    if (!selectedStory) return;
    try {
      const data = await apiRequest<Scene>('/scenes', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...s, story_id: selectedStory.id }),
      });
      setScenes(current => [...current, data]);
    } catch (e) {
      setStatusMsg('Không thể tạo cảnh: ' + (e as Error).message);
    }
  }

  async function addShot(s: Partial<Shot>) {
    try {
      const data = await apiRequest<Shot>('/shots', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(s),
      });
      setShots(current => [...current, data]);
    } catch (e) {
      setStatusMsg('Không thể tạo khung hình: ' + (e as Error).message);
    }
  }

  async function createRenderJob(projectId: string, sceneId: string | null) {
    const data = await apiRequest<RenderJob>('/render-jobs', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ project_id: projectId, scene_id: sceneId }),
    });
    setRenderJobs(current => [data, ...current]);
    return data;
  }

  const totalProjects = projects.length;
  const completedVideos = renderJobs.filter(j => j.status === 'completed').length;
  const activeRendering = renderJobs.filter(j => ['preparing', 'rendering', 'processing_audio', 'encoding'].includes(j.status)).length;
  const failedTasks = renderJobs.filter(j => j.status === 'failed').length;

  return (
    <div className="min-h-screen flex bg-gray-50">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-gray-200 flex flex-col">
        <div className="p-4 flex items-center gap-2">
          <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
            <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z"/><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
          </div>
          <span className="font-semibold text-gray-900">{T('app_title')}</span>
        </div>

        <div className="flex-1 overflow-y-auto p-2 space-y-1">
          {NAV_ITEMS.map(item => (
            <button
              key={item.id}
              onClick={() => { setView(item.id); setStatusMsg(''); }}
              className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition ${
                view === item.id ? 'bg-indigo-50 text-indigo-700 font-medium' : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" /></svg>
              <span>{T(item.labelKey)}</span>
            </button>
          ))}
          <div className="p-3 border-t border-gray-200 mt-4">
            <div className="flex items-center gap-2 text-xs text-gray-500 mb-2">
              <span className="w-2 h-2 rounded-full">{lang === 'vi' ? 'bg-green-500' : 'bg-blue-500'}</span>
              <span>{lang === 'vi' ? T('lang_vi') : T('lang_en')}</span>
            </div>
            <button onClick={() => setLang(lang === 'vi' ? 'en' : 'vi')} className="w-full text-sm text-gray-600 hover:text-gray-900">
              {lang === 'vi' ? T('lang_en') : T('lang_vi')}
            </button>
          </div>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 p-6 overflow-y-auto">
        <header className="mb-6 flex flex-col md:flex-row md:items-center justify-between gap-3">
          <h1 className="text-xl font-bold text-gray-900">{T(view === 'dashboard' ? 'dashboard' : view)}</h1>
          {statusMsg && (
            <div className="px-4 py-2 rounded bg-amber-50 border border-amber-200 text-amber-800 text-sm">{statusMsg}</div>
          )}
        </header>

        {view === 'dashboard' && <Dashboard projects={projects} totalProjects={totalProjects} completedVideos={completedVideos} activeRendering={activeRendering} failedTasks={failedTasks} T={T} onCreate={() => setView('new-project')} onSelect={selectProject} />}
        {view === 'new-project' && <NewProject T={T} onCreate={createProject} />}
        {view === 'story' && <StoryGenerator T={T} project={selectedProject} createStory={createStory} setView={setView} />}
        {view === 'character-studio' && <CharacterStudio T={T} project={selectedProject} characters={characters} addCharacter={addCharacter} removeCharacter={removeCharacter} setView={setView} />}
        {view === 'character-library' && <CharacterLibrary T={T} characters={characters} removeCharacter={removeCharacter} />}
        {view === 'storyboard' && <Storyboard T={T} story={selectedStory} scenes={scenes} shots={shots} addShot={addShot} setView={setView} />}
        {view === 'scene-editor' && <SceneEditor T={T} scenes={scenes} addScene={addScene} selectedStory={selectedStory} />}
        {view === 'animation-editor' && <AnimationEditor T={T} characters={characters} />}
        {view === 'voice-audio' && <VoiceAudio T={T} />}
        {view === 'render-queue' && <RenderQueue T={T} renderJobs={renderJobs} setRenderJobs={setRenderJobs} createRenderJob={createRenderJob} selectedProject={selectedProject} />}
        {view === 'video-preview' && <VideoPreview T={T} renderJobs={renderJobs} />}
        {view === 'asset-library' && <AssetLibrary T={T} />}
        {view === 'ai-settings' && <AISettings T={T} config={aiConfig} setAIConfig={setAIConfig} />}
        {view === 'app-settings' && <AppSettings T={T} lang={lang} setLang={setLang} />}
      </main>
    </div>
  );
}

/* ---------- Dashboard ---------- */
function Dashboard({ projects, totalProjects, completedVideos, activeRendering, failedTasks, T, onCreate, onSelect }: any) {
  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm">
          <div className="text-gray-500 text-xs uppercase tracking-wider font-semibold">{T('total_projects')}</div>
          <div className="text-3xl font-bold text-indigo-600 mt-1">{totalProjects}</div>
        </div>
        <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm">
          <div className="text-gray-500 text-xs uppercase tracking-wider font-semibold">{T('completed_videos')}</div>
          <div className="text-3xl font-bold text-green-600 mt-1">{completedVideos}</div>
        </div>
        <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm">
          <div className="text-gray-500 text-xs uppercase tracking-wider font-semibold">{T('active_rendering')}</div>
          <div className="text-3xl font-bold text-blue-600 mt-1">{activeRendering}</div>
        </div>
        <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm">
          <div className="text-gray-500 text-xs uppercase tracking-wider font-semibold">{T('failed_tasks')}</div>
          <div className="text-3xl font-bold text-red-600 mt-1">{failedTasks}</div>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold">{T('recent_projects')}</h2>
          <button onClick={onCreate} className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm hover:bg-indigo-700">{T('quick_create')}</button>
        </div>
        {projects.length === 0 ? (
          <div className="text-center py-12 text-gray-500">
            <p className="text-lg">{T('no_projects')}</p>
            <button onClick={onCreate} className="mt-4 text-indigo-600 font-medium hover:underline">{T('create_first_project')}</button>
          </div>
        ) : (
          <div className="space-y-3">
            {projects.map((p: any) => (
              <button key={p.id} onClick={() => onSelect(p)} className="w-full flex items-center justify-between p-3 rounded-lg border border-gray-100 hover:bg-gray-50 text-left">
                <div>
                  <div className="font-medium text-gray-900">{p.name}</div>
                  <div className="text-sm text-gray-500 truncate max-w-xs">{p.story_idea || ''}</div>
                </div>
                <div className="text-sm text-gray-400">{p.resolution} • {p.frame_rate} fps</div>
              </button>
            ))}
          </div>
        )}
      </div>
    </>
  );
}

/* ---------- New Project ---------- */
function NewProject({ T, onCreate }: any) {
  const [form, setForm] = useState({
    name: '', description: '', story_idea: '', style: '2D cartoon',
    duration: 30, resolution: '1080p', frame_rate: 24, language: 'vi',
    tone: 'Humor', audience: 'Children', characters_count: 3,
    dialogue_requirements: '', music_requirements: '',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onCreate({
      name: form.name, description: form.description, story_idea: form.story_idea,
      style: form.style, duration: Number(form.duration), resolution: form.resolution,
      frame_rate: Number(form.frame_rate), language: form.language, tone: form.tone,
      audience: form.audience, characters_count: form.characters_count,
      dialogue_requirements: form.dialogue_requirements,
      music_requirements: form.music_requirements,
    });
  };

  return (
    <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6 max-w-2xl">
      <h2 className="text-lg font-bold mb-4">{T('create_project')}</h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="col-span-2">
            <label className="block text-sm font-medium mb-1">{T('project_name')}</label>
            <input required className="w-full border border-gray-300 rounded px-3 py-2" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
          </div>
          <div className="col-span-2">
            <label className="block text-sm font-medium mb-1">{T('story_idea')}</label>
            <textarea className="w-full border border-gray-300 rounded px-3 py-2" rows={3} value={form.story_idea} onChange={e => setForm({ ...form, story_idea: e.target.value })} placeholder="Ví dụ: Một thỏ nhỏ phát hiện ra một khu rừng ma thuật..." />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">{T('video_style')}</label>
            <select className="w-full border border-gray-300 rounded px-3 py-2" value={form.style} onChange={e => setForm({ ...form, style: e.target.value })}>
              <option>2D cartoon</option>
              <option>Anime</option>
              <option>Disney style</option>
              <option>Manga</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">{T('duration')}</label>
            <select className="w-full border border-gray-300 rounded px-3 py-2" value={String(form.duration)} onChange={e => setForm({ ...form, duration: Number(e.target.value) })}>
              <option value="30">30 giây</option>
              <option value="60">1 phút</option>
              <option value="180">3 phút</option>
              <option value="300">5 phút</option>
              <option value="600">10 phút</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">{T('resolution')}</label>
            <select className="w-full border border-gray-300 rounded px-3 py-2" value={form.resolution} onChange={e => setForm({ ...form, resolution: e.target.value })}>
              <option value="720p">720p</option>
              <option value="1080p">1080p</option>
              <option value="1440p">1440p</option>
              <option value="4K">4K</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">{T('frame_rate')}</label>
            <select className="w-full border border-gray-300 rounded px-3 py-2" value={String(form.frame_rate)} onChange={e => setForm({ ...form, frame_rate: Number(e.target.value) })}>
              <option value="24">24 FPS</option>
              <option value="25">25 FPS</option>
              <option value="30">30 FPS</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">{T('language')}</label>
            <select className="w-full border border-gray-300 rounded px-3 py-2" value={form.language} onChange={e => setForm({ ...form, language: e.target.value })}>
              <option value="vi">Tiếng Việt</option>
              <option value="en">Tiếng Anh</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">{T('characters_count')}</label>
            <input className="w-full border border-gray-300 rounded px-3 py-2" type="number" value={form.characters_count} onChange={e => setForm({ ...form, characters_count: Number(e.target.value) || 1 })} />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">{T('tone')}</label>
            <input className="w-full border border-gray-300 rounded px-3 py-2" value={form.tone} onChange={e => setForm({ ...form, tone: e.target.value })} />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">{T('audience')}</label>
            <input className="w-full border border-gray-300 rounded px-3 py-2" value={form.audience} onChange={e => setForm({ ...form, audience: e.target.value })} />
          </div>
          <div className="col-span-2">
            <label className="block text-sm font-medium mb-1">{T('dialogue_requirements')}</label>
            <input className="w-full border border-gray-300 rounded px-3 py-2" value={form.dialogue_requirements} onChange={e => setForm({ ...form, dialogue_requirements: e.target.value })} placeholder="Yêu cầu đối thoại..." />
          </div>
          <div className="col-span-2">
            <label className="block text-sm font-medium mb-1">{T('music_requirements')}</label>
            <input className="w-full border border-gray-300 rounded px-3 py-2" value={form.music_requirements} onChange={e => setForm({ ...form, music_requirements: e.target.value })} placeholder="Yêu cầu âm nhạc..." />
          </div>
        </div>
        <div className="flex justify-end gap-2 mt-6">
          <button type="button" onClick={() => setForm({ name: '', description: '', story_idea: '', style: '2D cartoon', duration: 30, resolution: '1080p', frame_rate: 24, language: 'vi', tone: 'Humor', audience: 'Children', characters_count: 3, dialogue_requirements: '', music_requirements: '' })} className="px-4 py-2 border border-gray-300 rounded text-gray-700 hover:bg-gray-100">{T('cancel')}</button>
          <button type="submit" className="px-4 py-2 bg-indigo-600 text-white rounded hover:bg-indigo-700">{T('save')}</button>
        </div>
      </form>
    </div>
  );
}

/* ---------- Story Generator ---------- */
function StoryGenerator({ T, project, createStory, setView }: any) {
  const [idea, setIdea] = useState(project?.story_idea || '');
  const [generating, setGenerating] = useState(false);
  const [story, setStory] = useState<Story | null>(null);

  const generateStory = async () => {
    if (!idea.trim()) return;
    setGenerating(true);
    try {
      // Mock story generation - clearly labeled
      const storyData: Partial<Story> = {
        project_id: project?.id || '',
        title: 'Kịch bản: ' + idea,
        synopsis: 'Đây là kịch bản được tạo tự động từ ý tưởng của bạn. (Chế độ mô phỏng)',
        genre: 'Humor',
        theme: 'Hành động',
        setting: 'Rừng ma thuật',
        characters: JSON.stringify([{ name: 'Thỏ nhỏ', role: 'Chính nhân vật' }]),
        beginning: 'Thỏ nhỏ khám phá rừng.',
        conflict: 'Rừng ma thuật có những bí mật.',
        development: 'Thỏ nhỏ gặp bạn mới.',
        climax: 'Tìm thấy kho báu.',
        ending: 'Kết thúc vui vẻ.',
        narration: 'Một câu chuyện về tình bạn.',
        emotional_beats: JSON.stringify(['vui', 'buồn', 'hứng thú']),
        raw_json: JSON.stringify({ mock: true }),
        validated: 0,
      };
      const savedStory = await createStory(storyData);
      if (savedStory) setStory(savedStory);
    } catch (e) {
      alert('Lỗi tạo kịch bản: ' + (e as Error).message);
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6 max-w-4xl">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-bold">{T('story_generation')}</h2>
        <span className="text-xs px-2 py-1 bg-amber-100 text-amber-700 rounded">{T('mock_mode')}</span>
      </div>
      <div className="space-y-4 mb-6">
        <div>
          <label className="block text-sm font-medium mb-1">{T('story_idea')}</label>
          <textarea className="w-full border border-gray-300 rounded px-3 py-2" rows={4} value={idea} onChange={e => setIdea(e.target.value)} />
        </div>
        <button onClick={generateStory} disabled={generating || !idea.trim() || !project} className="px-4 py-2 bg-indigo-600 text-white rounded disabled:opacity-50 hover:bg-indigo-700">
          {generating ? T('loading') : T('generate_story')}
        </button>
      </div>

      {story && (
        <div className="space-y-4">
          <h3 className="text-lg font-bold border-b border-gray-200 pb-2">{T('title')}</h3>
          <div className="p-4 bg-gray-50 rounded border border-gray-100">
            <p className="font-medium">{story.title}</p>
            <p className="text-gray-600 mt-2">{story.synopsis}</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <div><span className="font-medium text-gray-500">{T('genre')}</span>: {story.genre}</div>
            <div><span className="font-medium text-gray-500">{T('theme')}</span>: {story.theme}</div>
            <div><span className="font-medium text-gray-500">{T('setting')}</span>: {story.setting}</div>
            <div><span className="font-medium text-gray-500">{T('characters')}</span>: {story.characters}</div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm mt-4">
            <div><span className="font-medium text-gray-500">{T('beginning')}</span>: {story.beginning}</div>
            <div><span className="font-medium text-gray-500">{T('conflict')}</span>: {story.conflict}</div>
            <div><span className="font-medium text-gray-500">{T('development')}</span>: {story.development}</div>
            <div><span className="font-medium text-gray-500">{T('climax')}</span>: {story.climax}</div>
            <div><span className="font-medium text-gray-500">{T('ending')}</span>: {story.ending}</div>
            <div><span className="font-medium text-gray-500">{T('narration')}</span>: {story.narration}</div>
          </div>
          <button onClick={() => setView('storyboard')} className="mt-4 text-indigo-600 font-medium hover:underline">{T('next')}: {T('storyboard')}</button>
        </div>
      )}
    </div>
  );
}

/* ---------- Character Studio ---------- */
function CharacterStudio({ T, project, characters, addCharacter, removeCharacter, setView }: {
  T: (key: string) => string;
  project: Project | null;
  characters: Character[];
  addCharacter: (character: Partial<Character>) => Promise<void>;
  removeCharacter: (id: string) => Promise<void>;
  setView: (view: string) => void;
}) {
  const [form, setForm] = useState({
    name: '', species: 'Thỏ', age_category: 'Trẻ em', personality: 'Humor', role: 'Chính nhân vật',
    body_proportions: '', main_colors: '', clothing: '', accessories: '', voice_profile: '', animation_profile: '', design_references: '',
  });

  const EXPRESSIONS = ['neutral', 'happy', 'sad', 'angry', 'surprised', 'scared', 'confused', 'excited', 'laughing', 'crying', 'thinking'];
  const MOUTH_SHAPES = ['rest', 'open', 'wide', 'closed', 'smile', 'round', 'teeth'];

  return (
    <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6 max-w-4xl">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-lg font-bold">{T('nav_character_studio')}</h2>
        <button onClick={() => setView('character-library')} className="px-3 py-1 text-xs border border-gray-300 rounded text-gray-600 hover:bg-gray-100">{T('nav_character_library')}</button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
        <div className="space-y-4">
          <h3 className="text-base font-bold">{T('create_project')}</h3>
          <div className="space-y-3">
            <input className="w-full border border-gray-300 rounded px-3 py-2" placeholder={T('project_name')} value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
            <select className="w-full border border-gray-300 rounded px-3 py-2" value={form.species} onChange={e => setForm({ ...form, species: e.target.value })}>
              <option>Thỏ</option><option>Mèo</option><option>Chó</option><option>Gấu</option><option>Rái</option>
            </select>
            <select className="w-full border border-gray-300 rounded px-3 py-2" value={form.age_category} onChange={e => setForm({ ...form, age_category: e.target.value })}>
              <option>Trẻ em</option><option>Thiếu niên</option><option>Người lớn</option>
            </select>
            <input className="w-full border border-gray-300 rounded px-3 py-2" placeholder={T('personality')} value={form.personality} onChange={e => setForm({ ...form, personality: e.target.value })} />
            <input className="w-full border border-gray-300 rounded px-3 py-2" placeholder={T('role')} value={form.role} onChange={e => setForm({ ...form, role: e.target.value })} />
            <input className="w-full border border-gray-300 rounded px-3 py-2" placeholder={T('main_colors')} value={form.main_colors} onChange={e => setForm({ ...form, main_colors: e.target.value })} />
            <input className="w-full border border-gray-300 rounded px-3 py-2" placeholder={T('clothing')} value={form.clothing} onChange={e => setForm({ ...form, clothing: e.target.value })} />
            <button disabled={!project} onClick={() => { addCharacter({ ...form, project_id: project?.id, approved: 0 }); setForm({ name: '', species: 'Thỏ', age_category: 'Trẻ em', personality: 'Humor', role: 'Chính nhân vật', body_proportions: '', main_colors: '', clothing: '', accessories: '', voice_profile: '', animation_profile: '', design_references: '' }); }} className="w-full py-2 bg-indigo-600 text-white rounded hover:bg-indigo-700 disabled:opacity-50">{T('save')}</button>
          </div>
        </div>
        <div className="space-y-4">
          <h3 className="text-base font-bold">{T('expression')}</h3>
          <div className="grid grid-cols-3 gap-2">
            {EXPRESSIONS.map(expr => (
              <button key={expr} className="px-3 py-2 border border-gray-300 rounded text-xs text-center hover:bg-indigo-50">{T(expr)}</button>
            ))}
          </div>
          <h3 className="text-base font-bold mt-4">{T('mouth_shape')}</h3>
          <div className="grid grid-cols-4 gap-2">
            {MOUTH_SHAPES.map(shape => (
              <button key={shape} className="px-2 py-2 border border-gray-300 rounded text-xs text-center hover:bg-indigo-50">{T(shape)}</button>
            ))}
          </div>
        </div>
      </div>

      <div className="border border-gray-200 rounded-lg p-4">
        <h3 className="text-base font-bold mb-3">{T('characters')}</h3>
        <div className="space-y-3">
          {characters.map(c => (
            <div key={c.id} className="flex items-center justify-between p-2 rounded border border-gray-100 hover:bg-gray-50">
              <div>
                <div className="font-medium">{c.name}</div>
                <div className="text-xs text-gray-500">{c.species} • {c.age_category} • {c.role}</div>
              </div>
              <div className="flex gap-1">
                <button onClick={() => removeCharacter(c.id)} className="px-2 py-1 text-xs border border-gray-300 rounded text-red-600 hover:bg-red-50">{T('delete')}</button>
              </div>
            </div>
          ))}
          {characters.length === 0 && <div className="text-gray-500 text-sm italic">Chưa có nhân vật.</div>}
        </div>
      </div>
    </div>
  );
}

/* ---------- Character Library ---------- */
function CharacterLibrary({ T, characters, removeCharacter }: {
  T: (key: string) => string;
  characters: Character[];
  removeCharacter: (id: string) => Promise<void>;
}) {
  return (
    <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6 max-w-4xl">
      <h2 className="text-lg font-bold mb-4">{T('character_library')}</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {characters.map(c => (
          <div key={c.id} className="p-4 rounded-lg border border-gray-200 bg-white">
            <div className="w-24 h-24 bg-indigo-100 rounded-full flex items-center justify-center mx-auto mb-3 text-indigo-600 text-xl font-bold">{c.name.charAt(0)}</div>
            <div className="font-medium text-gray-900 text-center">{c.name}</div>
            <div className="text-xs text-gray-500 text-center mt-1">{c.species} • {c.age_category}</div>
            <div className="text-xs text-gray-500 text-center mt-1">{c.role}</div>
            <div className="mt-3 flex gap-2">
              <button onClick={() => removeCharacter(c.id)} className="flex-1 py-1.5 text-xs border border-gray-300 rounded text-red-600 hover:bg-red-50">{T('delete')}</button>
            </div>
          </div>
        ))}
        {characters.length === 0 && <div className="col-span-full text-center py-8 text-gray-500">Chưa có nhân vật. Hãy tạo nhân vật trong {T('nav_character_studio')}.</div>}
      </div>
    </div>
  );
}

/* ---------- Storyboard ---------- */
function Storyboard({ T, story, scenes, shots, addShot, setView }: {
  T: (key: string) => string;
  story: Story | null;
  scenes: Scene[];
  shots: Shot[];
  addShot: (shot: Partial<Shot>) => Promise<void>;
  setView: (view: string) => void;
}) {
  const [newShot, setNewShot] = useState({ shot_id: '', visual_description: '', camera_angle: 'Wide shot', camera_distance: 'Medium', camera_movement: 'Static', background: 'Forest', character_expressions: 'Neutral', character_actions: 'Stand', estimated_duration: 5 });

  return (
    <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6 max-w-5xl">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-lg font-bold">{T('storyboard')}</h2>
          <p className="text-gray-500 text-sm">{story ? story.title : ''}</p>
        </div>
        <button onClick={() => setView('render-queue')} className="px-4 py-2 bg-indigo-600 text-white rounded hover:bg-indigo-700">{T('render')}</button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <h3 className="text-base font-bold mb-3">{T('scenes')}</h3>
          <div className="space-y-3">
            {scenes.map(s => (
              <div key={s.id} className="p-3 rounded border border-gray-200 bg-gray-50">
                <div className="font-medium">{s.scene_id} - {s.title}</div>
                <div className="text-xs text-gray-600">{s.location} • {s.time_of_day} • {s.duration}s</div>
                <div className="text-sm text-gray-700 mt-1">{s.dialogue || ''}</div>
              </div>
            ))}
            {scenes.length === 0 && <div className="text-gray-500 text-sm italic">Chưa có cảnh. Hãy tạo cảnh.</div>}
          </div>
          <button onClick={() => setView('scene-editor')} className="mt-3 text-indigo-600 text-sm font-medium hover:underline">+ {T('add')} {T('scenes')}</button>
        </div>

        <div className="space-y-6">
          <div className="border border-gray-200 rounded-lg p-4 bg-gray-50">
            <h3 className="text-base font-bold mb-3">{T('shots')}</h3>
            <div className="space-y-3">
              {shots.map(s => (
                <div key={s.id} className="p-2 rounded border border-gray-100 bg-white text-sm">
                  <div className="font-medium">{s.shot_id}</div>
                  <div className="text-xs text-gray-600">{s.camera_angle} • {s.camera_movement}</div>
                  <div className="text-xs text-gray-500">{s.visual_description}</div>
                </div>
              ))}
              {shots.length === 0 && <div className="text-gray-500 text-sm italic">Chưa có khung hình.</div>}
            </div>
          </div>

          <div className="border border-gray-200 rounded-lg p-4 bg-white">
            <h3 className="text-base font-bold mb-3">Thêm {T('shots')}</h3>
            <div className="space-y-3">
              <input required className="w-full border border-gray-300 rounded px-3 py-2" placeholder="Mã khung hình" value={newShot.shot_id} onChange={e => setNewShot({ ...newShot, shot_id: e.target.value })} />
              <input className="w-full border border-gray-300 rounded px-3 py-2" placeholder={T('visual_description')} value={newShot.visual_description} onChange={e => setNewShot({ ...newShot, visual_description: e.target.value })} />
              <select className="w-full border border-gray-300 rounded px-3 py-2" value={newShot.camera_angle} onChange={e => setNewShot({ ...newShot, camera_angle: e.target.value })}>
                <option>Wide shot</option><option>Medium shot</option><option>Close-up</option><option>Extreme close-up</option><option>Over-the-shoulder</option><option>Tracking shot</option><option>Static shot</option><option>Pan</option><option>Zoom</option>
              </select>
              <select className="w-full border border-gray-300 rounded px-3 py-2" value={newShot.camera_movement} onChange={e => setNewShot({ ...newShot, camera_movement: e.target.value })}>
                <option>Static</option><option>Pan</option><option>Zoom</option><option>Tracking</option>
              </select>
              <input className="w-full border border-gray-300 rounded px-3 py-2" type="number" placeholder={T('estimated_duration')} value={newShot.estimated_duration} onChange={e => setNewShot({ ...newShot, estimated_duration: Number(e.target.value) || 0 })} />
              <button disabled={!scenes.length || !newShot.shot_id.trim()} onClick={() => { addShot({ ...newShot, scene_id: scenes[0].id }); setNewShot({ shot_id: '', visual_description: '', camera_angle: 'Wide shot', camera_distance: 'Medium', camera_movement: 'Static', background: 'Forest', character_expressions: 'Neutral', character_actions: 'Stand', estimated_duration: 5 }); }} className="w-full py-2 bg-indigo-600 text-white rounded hover:bg-indigo-700 disabled:opacity-50">{T('add')}</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------- Scene Editor ---------- */
function SceneEditor({ T, scenes, addScene, selectedStory }: {
  T: (key: string) => string;
  scenes: Scene[];
  addScene: (scene: Partial<Scene>) => Promise<void>;
  selectedStory: Story | null;
}) {
  const [form, setForm] = useState({ scene_id: '', title: '', location: '', time_of_day: 'Day', duration: 10, dialogue: '' });

  return (
    <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6 max-w-4xl">
      <h2 className="text-lg font-bold mb-4">{T('nav_scene_editor')}</h2>
      {selectedStory && (
        <form onSubmit={event => {
          event.preventDefault();
          addScene(form);
          setForm({ scene_id: '', title: '', location: '', time_of_day: 'Day', duration: 10, dialogue: '' });
        }} className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-6">
          <input required aria-label="Mã cảnh" className="border border-gray-300 rounded px-3 py-2" placeholder="Mã cảnh" value={form.scene_id} onChange={event => setForm({ ...form, scene_id: event.target.value })} />
          <input required aria-label="Tên cảnh" className="border border-gray-300 rounded px-3 py-2" placeholder="Tên cảnh" value={form.title} onChange={event => setForm({ ...form, title: event.target.value })} />
          <input aria-label={T('location')} className="border border-gray-300 rounded px-3 py-2" placeholder={T('location')} value={form.location} onChange={event => setForm({ ...form, location: event.target.value })} />
          <input aria-label={T('dialogue')} className="border border-gray-300 rounded px-3 py-2" placeholder={T('dialogue')} value={form.dialogue} onChange={event => setForm({ ...form, dialogue: event.target.value })} />
          <input aria-label={T('duration_seconds')} type="number" min="1" className="border border-gray-300 rounded px-3 py-2" value={form.duration} onChange={event => setForm({ ...form, duration: Number(event.target.value) })} />
          <button type="submit" className="px-4 py-2 bg-indigo-600 text-white rounded hover:bg-indigo-700">{T('add')} {T('scenes')}</button>
        </form>
      )}
      <div className="space-y-4">
        {scenes.map(s => (
          <div key={s.id} className="p-4 rounded border border-gray-200 bg-gray-50">
            <div className="font-medium text-gray-900">{s.title}</div>
            <div className="text-sm text-gray-600 mt-1">{s.location} • {s.time_of_day} • {s.duration}s</div>
            <div className="text-sm text-gray-700 mt-2">{s.dialogue || ''}</div>
          </div>
        ))}
        {scenes.length === 0 && <div className="text-gray-500 text-sm italic">{selectedStory ? 'Chưa có cảnh.' : 'Hãy chọn hoặc tạo dự án và kịch bản trước.'}</div>}
      </div>
    </div>
  );
}

/* ---------- Animation Editor ---------- */
function AnimationEditor({ T, characters }: { T: (key: string) => string; characters: Character[] }) {
  const ACTIONS = [
    { id: 'idle', label: T('idle_action') },
    { id: 'walk', label: T('walk_action') },
    { id: 'run', label: T('run_action') },
    { id: 'jump', label: T('jump_action') },
    { id: 'wave', label: T('wave_action') },
    { id: 'sit', label: T('sit_action') },
    { id: 'stand', label: T('stand_action') },
    { id: 'talk', label: T('talk_action') },
    { id: 'laugh', label: T('laugh_action') },
    { id: 'point', label: T('point_action') },
    { id: 'dance', label: T('dance_action') },
  ];

  return (
    <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6 max-w-4xl">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-lg font-bold">{T('nav_animation_editor')}</h2>
        <span className="text-xs px-2 py-1 bg-blue-100 text-blue-700 rounded">Motion Canvas</span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-4">
          <h3 className="text-base font-bold">{T('characters')}</h3>
          <div className="space-y-2">
            {characters.map(c => (
              <div key={c.id} className="flex items-center justify-between p-2 rounded border border-gray-100 bg-white">
                <div className="font-medium">{c.name}</div>
                <div className="text-xs text-gray-500">{c.role}</div>
              </div>
            ))}
          </div>
        </div>
        <div className="space-y-4">
          <h3 className="text-base font-bold">{T('actions')}</h3>
          <div className="grid grid-cols-3 gap-2">
            {ACTIONS.map(a => (
              <button key={a.id} className="px-3 py-2 border border-indigo-200 rounded bg-indigo-50 text-indigo-700 text-sm hover:bg-indigo-100">{a.label}</button>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-6 border border-gray-200 rounded-lg p-6 bg-gray-50 text-center">
        <div className="w-48 h-36 bg-white rounded border border-gray-200 mx-auto flex flex-col items-center justify-center gap-2">
          <div className="w-16 h-16 bg-indigo-100 rounded-full flex items-center justify-center text-indigo-600 text-2xl mb-2">🎬</div>
          <div className="text-sm font-medium text-gray-700">{T('animation_preview')}</div>
          <div className="text-xs text-gray-500">SVG puppet animation</div>
        </div>
        <p className="text-xs text-gray-500 mt-2">Sử dụng Motion Canvas để xuất hoạt ảnh nhân vật SVG.</p>
      </div>
    </div>
  );
}

/* ---------- Voice & Audio ---------- */
function VoiceAudio({ T }: { T: (key: string) => string }) {
  return (
    <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6 max-w-4xl">
      <h2 className="text-lg font-bold mb-4">{T('nav_voice_audio')}</h2>
      <div className="space-y-4">
        <div className="p-4 rounded border border-gray-200 bg-gray-50">
          <div className="font-medium">{T('audio_timeline')}</div>
          <div className="text-sm text-gray-600 mt-1">Quản lý đối thoại, giọng nói, âm nhạc nền và âm thanh hiệu ứng.</div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-4 rounded border border-gray-200 bg-white">
            <div className="text-xs text-gray-500 uppercase">{T('background_music')}</div>
            <div className="w-full bg-gray-200 rounded h-2 mt-2"><div className="bg-indigo-600 h-2 rounded w-2/3"></div></div>
            <div className="text-sm mt-2">{T('volume')}</div>
          </div>
          <div className="p-4 rounded border border-gray-200 bg-white">
            <div className="text-xs text-gray-500 uppercase">{T('sound_effects')}</div>
            <div className="w-full bg-gray-200 rounded h-2 mt-2"><div className="bg-green-600 h-2 rounded w-1/2"></div></div>
            <div className="text-sm mt-2">{T('volume')}</div>
          </div>
          <div className="p-4 rounded border border-gray-200 bg-white">
            <div className="text-xs text-gray-500 uppercase">{T('fade_in')} / {T('fade_out')}</div>
            <div className="text-sm mt-2">Điều chỉnh chuyển đổi âm thanh</div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------- Render Queue ---------- */
function RenderQueue({ T, renderJobs, setRenderJobs, createRenderJob, selectedProject }: {
  T: (key: string) => string;
  renderJobs: RenderJob[];
  setRenderJobs: React.Dispatch<React.SetStateAction<RenderJob[]>>;
  createRenderJob: (projectId: string, sceneId: string | null) => Promise<RenderJob>;
  selectedProject: Project | null;
}) {
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    let timer: number;
    const refresh = async () => {
      try {
        const jobs = await apiRequest<RenderJob[]>('/render-jobs');
        if (active) {
          setRenderJobs(jobs);
          setError('');
        }
      } catch (e) {
        if (active) setError((e as Error).message);
      }
      if (active) timer = window.setTimeout(refresh, 1000);
    };
    void refresh();
    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [setRenderJobs]);

  async function updateJobAction(jobId: string, action: 'cancel' | 'retry') {
    setError('');
    try {
      await apiRequest<RenderJob>(`/render-jobs/${jobId}/${action}`, { method: 'POST' });
      setRenderJobs(await apiRequest<RenderJob[]>('/render-jobs'));
    } catch (e) {
      setError((e as Error).message);
    }
  }

  return (
    <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6 max-w-4xl">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-lg font-bold">{T('render_queue')}</h2>
        <button disabled={!selectedProject} onClick={() => {
          setError('');
          if (selectedProject) createRenderJob(selectedProject.id, null).catch((e: Error) => setError(e.message));
        }} className="px-4 py-2 bg-indigo-600 text-white rounded hover:bg-indigo-700 disabled:opacity-50">{T('render_sample_scene')}</button>
      </div>

      <p className="mb-1 text-sm text-gray-700">{T('renderer_pipeline')}</p>
      <p className="mb-4 text-xs text-gray-500">{T('sample_render_note')}</p>
      {error && <p role="alert" className="mb-3 text-sm text-red-700">{error}</p>}
      <div className="space-y-3">
        {renderJobs.map(j => (
          <div key={j.id} className="p-3 rounded border border-gray-200 bg-gray-50">
            <div className="flex items-center justify-between">
              <div>
                <div className="font-medium">{j.id.substring(0, 8)}</div>
                <div className="text-xs text-gray-600">{j.scene_id ? 'Cảnh ' + j.scene_id : 'Toàn bộ dự án'}</div>
              </div>
              <div className="flex items-center gap-2">
                <div className="text-sm font-medium">{T(j.status)}</div>
                {(j.status === 'pending' || j.status === 'running') && (
                  <button onClick={() => void updateJobAction(j.id, 'cancel')} className="px-2 py-1 text-xs border border-red-300 rounded text-red-700 hover:bg-red-50">{T('cancel')}</button>
                )}
                {j.status === 'failed' && (
                  <button onClick={() => void updateJobAction(j.id, 'retry')} className="px-2 py-1 text-xs border border-indigo-300 rounded text-indigo-700 hover:bg-indigo-50">{T('retry_render')}</button>
                )}
              </div>
            </div>
            <progress aria-label={`${T('progress')}: ${j.progress}%`} className="w-full h-2 mt-2" max={100} value={j.progress} />
            {j.error_log && <p className="mt-2 text-sm text-red-700" role="status">{j.error_log}</p>}
            {j.start_time && <p className="mt-1 text-xs text-gray-500">Bắt đầu: {new Date(j.start_time + 'Z').toLocaleString()}</p>}
          </div>
        ))}
        {renderJobs.length === 0 && <div className="text-gray-500 text-sm italic">Chưa có công việc xuất.</div>}
      </div>
    </div>
  );
}

/* ---------- Video Preview ---------- */
function VideoPreview({ T, renderJobs }: { T: (key: string) => string; renderJobs: RenderJob[] }) {
  const completed = renderJobs.filter(j => j.status === 'completed' && j.output_file);
  return (
    <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6 max-w-4xl">
      <h2 className="text-lg font-bold mb-4">{T('video_preview')}</h2>
      {completed.length === 0 ? (
        <div className="text-center py-12 text-gray-500">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-3 text-gray-400 text-2xl">🎬</div>
          <p>Chưa có video nào được xuất.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {completed.map(j => (
            <div key={j.id} className="p-4 rounded border border-gray-200 bg-gray-50">
              <div className="font-medium">Video {j.id.substring(0, 8)}</div>
              <div className="text-sm text-gray-600">Trạng thái: {T(j.status)}</div>
              <video className="mt-3 w-full max-w-2xl bg-black rounded" controls playsInline src={`${API_BASE}/render-jobs/${j.id}/video`}>
                Trình duyệt không hỗ trợ phát video.
              </video>
              <a className="mt-2 inline-block text-indigo-700 underline" href={`${API_BASE}/render-jobs/${j.id}/video`} download={j.output_file || undefined}>Tải MP4</a>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ---------- Asset Library ---------- */
function AssetLibrary({ T }: any) {
  return (
    <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6 max-w-4xl">
      <h2 className="text-lg font-bold mb-4">{T('nav_asset_library')}</h2>
      <div className="text-gray-500 text-sm">Thư viện tài nguyên - SVG, PNG, âm thanh sẽ được hiển thị ở đây.</div>
    </div>
  );
}

/* ---------- AI Settings ---------- */
function AISettings({ T, config, setAIConfig }: any) {
  const [form, setForm] = useState({
    gateway_url: config?.gateway_url || 'http://localhost:8000',
    provider: config?.provider || 'FreeLLMAPI',
    model: config?.model || '',
    timeout: config?.timeout || 30,
    retry_count: config?.retry_count || 3,
    fallback_model: config?.fallback_model || '',
    api_key: '',
  });

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const r = await fetch(`${API_BASE}/ai-config`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ gateway_url: form.gateway_url, provider: form.provider, model: form.model, timeout: form.timeout, retry_count: form.retry_count, fallback_model: form.fallback_model, request_limits: '' }),
      });
      const data = await r.json();
      setAIConfig(data);
      alert(T('success'));
    } catch (err) {
      alert(T('error') + ': ' + (err as Error).message);
    }
  };

  const testConn = async () => {
    try {
      const r = await fetch(`${API_BASE}/ai-config/test`, { method: 'POST' });
      const data = await r.json();
      alert(data.connected ? T('connected') : T('disconnected') + '\n' + (data.message || ''));
    } catch (err) {
      alert(T('disconnected'));
    }
  };

  return (
    <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6 max-w-2xl">
      <h2 className="text-lg font-bold mb-4">{T('ai_provider_settings')}</h2>
      <form onSubmit={handleSave} className="space-y-4">
        <div>
          <label className="block text-sm font-medium mb-1">{T('gateway_url')}</label>
          <input className="w-full border border-gray-300 rounded px-3 py-2" value={form.gateway_url} onChange={e => setForm({ ...form, gateway_url: e.target.value })} />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">{T('provider')}</label>
            <select className="w-full border border-gray-300 rounded px-3 py-2" value={form.provider} onChange={e => setForm({ ...form, provider: e.target.value })}>
              <option>FreeLLMAPI</option><option>Anthropic</option><option>OpenAI-compatible</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">{T('model')}</label>
            <input className="w-full border border-gray-300 rounded px-3 py-2" value={form.model} onChange={e => setForm({ ...form, model: e.target.value })} placeholder="ten mo hinh" />
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">{T('timeout')}</label>
            <input className="w-full border border-gray-300 rounded px-3 py-2" type="number" value={form.timeout} onChange={e => setForm({ ...form, timeout: Number(e.target.value) || 30 })} />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">{T('retry_count')}</label>
            <input className="w-full border border-gray-300 rounded px-3 py-2" type="number" value={form.retry_count} onChange={e => setForm({ ...form, retry_count: Number(e.target.value) || 3 })} />
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">{T('fallback_model')}</label>
          <input className="w-full border border-gray-300 rounded px-3 py-2" value={form.fallback_model} onChange={e => setForm({ ...form, fallback_model: e.target.value })} placeholder="mo hinh du phong" />
        </div>
        <div className="bg-amber-50 border border-amber-200 rounded p-3 mb-4">
          <p className="text-xs text-amber-700">{T('ai_settings_notice')}</p>
          <p className="text-xs text-amber-700 mt-1">{T('localhost_only')}</p>
        </div>
        <div className="flex gap-2">
          <button type="button" onClick={testConn} className="px-4 py-2 border border-gray-300 rounded text-gray-700 hover:bg-gray-100">{T('test_connection')}</button>
          <button type="submit" className="px-4 py-2 bg-indigo-600 text-white rounded hover:bg-indigo-700">{T('save')}</button>
        </div>
      </form>
      <div className="mt-6 p-4 rounded border border-gray-200 bg-gray-50 text-sm">
        <div className="font-medium mb-1">{T('mock_mode')}</div>
        <p className="text-gray-600">Hiện chưa có khóa API. Tính năng tạo kịch bản chạy ở chế độ mô phỏng. Hãy cấu hình nhà cung cấp AI ở trên để sử dụng thật.</p>
      </div>
    </div>
  );
}

/* ---------- App Settings ---------- */
function AppSettings({ T, lang, setLang }: any) {
  return (
    <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6 max-w-2xl">
      <h2 className="text-lg font-bold mb-4">{T('nav_app_settings')}</h2>
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium mb-2">{T('theme')}</label>
          <div className="flex gap-3">
            <button onClick={() => {}} className="px-4 py-2 border border-gray-300 rounded bg-gray-100">{T('light_mode')}</button>
            <button onClick={() => {}} className="px-4 py-2 border border-gray-300 rounded text-indigo-600">{T('dark_mode')}</button>
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium mb-2">{T('language')}</label>
          <div className="flex gap-3">
            <button onClick={() => setLang('vi')} className={`px-4 py-2 border border-gray-300 rounded ${lang === 'vi' ? 'bg-indigo-600 text-white' : 'text-indigo-600'}`}>{T('lang_vi')}</button>
            <button onClick={() => setLang('en')} className={`px-4 py-2 border border-gray-300 rounded ${lang === 'en' ? 'bg-indigo-600 text-white' : 'text-indigo-600'}`}>{T('lang_en')}</button>
          </div>
        </div>
        <div className="pt-4 border-t border-gray-200">
          <div className="text-xs text-gray-500">{T('environment_report')}</div>
          <div className="text-xs text-gray-500 mt-1">Windows 11 • Node.js v24.19.0 • Python 3.14.4 • FFmpeg đã cài đặt • Blender chưa cài đặt</div>
        </div>
      </div>
    </div>
  );
}
