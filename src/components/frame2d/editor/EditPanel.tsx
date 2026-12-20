import { useFrame } from '../FrameContext';
import { NodeEditor } from './NodeEditor';
import { MemberEditor } from './MemberEditor';
import { GlobalLoadsEditor } from './GlobalLoadsEditor';

export function EditPanel() {
  const {
    editGroup,
    fa,
    model,
    selectedMemberId,
    selectedNodeId,
    setEditGroup,
    setSelectedLoad,
    setSelectedMemberId,
    setSelectedNodeId,
  } = useFrame();

  return (
    <>
      <div className="frame-groups">
        {(['node', 'member', 'loads'] as const).map((id, i) => (
          <button
            type="button"
            key={id}
            aria-pressed={editGroup === id}
            disabled={id === 'loads' && !model.members.length}
            onClick={() => {
              setEditGroup(id);
              if (id === 'node') {
                setSelectedNodeId(selectedNodeId || model.nodes[0]?.id || '');
                setSelectedMemberId('');
              }
              if (id === 'member') {
                setSelectedMemberId(selectedMemberId || model.members[0]?.id || '');
                setSelectedNodeId('');
              }
              setSelectedLoad(null);
            }}
          >
            {(fa ? ['گره', 'عضو', 'بارهای کل'] : ['Node', 'Member', 'All loads'])[i]}
          </button>
        ))}
      </div>
      {editGroup === 'node' ? <NodeEditor /> : editGroup === 'member' ? <MemberEditor /> : <GlobalLoadsEditor />}
    </>
  );
}
