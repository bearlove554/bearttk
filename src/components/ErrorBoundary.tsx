import { Component, type ReactNode } from 'react';
import { SAVE_KEY } from '@/engine/save';

interface Props { children: ReactNode }
interface State { failed: boolean; message: string }

export default class ErrorBoundary extends Component<Props, State> {
  state: State = { failed: false, message: '' };

  static getDerivedStateFromError() { return { failed: true }; }

  private recover = () => {
    if (!this.state.failed) this.setState({ failed: true });
  };

  componentDidMount() {
    window.addEventListener('error', this.recover);
    window.addEventListener('unhandledrejection', this.recover);
  }

  componentWillUnmount() {
    window.removeEventListener('error', this.recover);
    window.removeEventListener('unhandledrejection', this.recover);
  }

  private exportSave = () => {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (raw === null) {
        this.setState({ message: '本机尚无存档可导出。' });
        return;
      }
      const url = URL.createObjectURL(new Blob([raw], { type: 'application/json' }));
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = 'zombie-tower-save-recovery.json';
      document.body.append(anchor);
      try {
        anchor.click();
        this.setState({ message: '已发起下载，请在重新加载前确认文件已保存。' });
      } finally {
        anchor.remove();
        window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      }
    } catch {
      this.setState({ message: '无法导出，请检查本机存储和下载权限后重试。' });
    }
  };

  render() {
    if (!this.state.failed) return this.props.children;
    return <main className="grid min-h-dvh place-items-center bg-[#0b1020] px-5 text-slate-100">
      <section role="alert" className="w-full max-w-sm rounded-2xl border border-cyan-300/30 bg-slate-950 p-5 shadow-[0_0_40px_#22d3ee18]">
        <p className="text-xs font-bold text-rose-300">SYSTEM RECOVERY</p>
        <h1 className="mt-2 text-xl font-black">防线暂时失联</h1>
        <p className="mt-2 text-sm text-slate-400">游戏遇到意外错误。可以先导出本机存档，再重新加载。</p>
        <div className="mt-5 grid gap-2">
          <button className="bg-cyan-300 px-3 py-3 font-black text-slate-950" onClick={() => location.reload()}>重新加载游戏</button>
          <button className="border border-amber-300/40 px-3 py-3 font-bold text-amber-100" onClick={this.exportSave}>安全导出当前存档</button>
        </div>
        {this.state.message && <p role="status" className="mt-3 text-sm text-amber-100">{this.state.message}</p>}
      </section>
    </main>;
  }
}
