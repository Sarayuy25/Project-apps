import { Moon, Sun } from 'lucide-react';
import useSettingsStore from '../../stores/useSettingsStore';

export default function ThemeToggle() {
    const { theme, toggleTheme } = useSettingsStore();

    return (
        <button
            className="btn-icon"
            onClick={toggleTheme}
            title={theme === 'dark' ? 'Mode Terang' : 'Mode Gelap'}
            style={{ color: 'var(--text-secondary)' }}
        >
            {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
        </button>
    );
}
