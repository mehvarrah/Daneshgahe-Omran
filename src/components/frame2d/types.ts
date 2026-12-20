import type { SupportType } from '../../lib/structural/frame2d_engine';

export type DiagramOverlay = 'none' | 'bmd' | 'sfd' | 'afd' | 'deformed' | 'stress';
export type CanvasTool =
  | 'select'
  | 'pan'
  | 'add_node'
  | 'add_frame'
  | 'add_truss'
  | 'hinge_release'
  | 'delete_item'
  | 'sup_pin'
  | 'sup_roller_y'
  | 'sup_roller_x'
  | 'sup_fixed'
  | 'sup_spring'
  | 'sup_free'
  | 'load_fy'
  | 'load_fx'
  | 'load_mz'
  | 'load_w'
  | 'load_p'
  | 'load_m0';

export type InspectorTab = 'member_diag' | 'nodes_table' | 'members_table' | 'equations';

export interface CameraState {
  cx: number;
  cy: number;
  pxPerM: number;
}

export type DragInfo =
  | {
      kind: 'pan';
      startClientX: number;
      startClientY: number;
      origCx: number;
      origCy: number;
      moved: boolean;
    }
  | {
      kind: 'node';
      nodeId: string;
      startClientX: number;
      startClientY: number;
      origX: number;
      origY: number;
      moved: boolean;
    }
  | {
      kind: 'member';
      memberId: string;
      startId: string;
      endId: string;
      startClientX: number;
      startClientY: number;
      origStartX: number;
      origStartY: number;
      origEndX: number;
      origEndY: number;
      moved: boolean;
    }
  | {
      kind: 'draw_member';
      memberKind: 'frame' | 'truss';
      startNodeId: string;
      startClientX: number;
      startClientY: number;
      moved: boolean;
    }
  | { kind: 'move_p'; memberId: string; loadId: string; moved: boolean }
  | { kind: 'scale_p'; memberId: string; loadId: string; moved: boolean }
  | { kind: 'move_m0'; memberId: string; loadId: string; moved: boolean }
  | { kind: 'scale_m0'; memberId: string; loadId: string; startClientY: number; origM0: number; moved: boolean }
  | {
      kind: 'scale_w1' | 'scale_w2' | 'scale_w_both';
      memberId: string;
      loadId: string;
      startClientX: number;
      startClientY: number;
      origW1: number;
      origW2: number;
      moved: boolean;
    }
  | {
      kind: 'scale_w_body';
      memberId: string;
      loadId: string;
      startClientX: number;
      startClientY: number;
      origW1: number;
      origW2: number;
      origSr: number;
      origEr: number;
      gestureAxis: 'undecided' | 'along' | 'perp';
      moved: boolean;
    }
  | { kind: 'span_w_start' | 'span_w_end'; memberId: string; loadId: string; moved: boolean }
  | {
      kind: 'scale_node_fy' | 'scale_node_fx' | 'scale_node_mz';
      nodeId: string;
      startClientY: number;
      origVal: number;
      moved: boolean;
    }
  | {
      kind: 'rotate_support';
      nodeId: string;
      moved: boolean;
    }
  | {
      kind: 'move_support';
      sourceNodeId: string;
      support: SupportType;
      supportAngleDeg?: number;
      startClientX: number;
      startClientY: number;
      origX: number;
      origY: number;
      moved: boolean;
    }
  | {
      kind: 'place_load_p';
      memberId: string;
      loadId: string;
      val: number;
      moved: boolean;
    }
  | {
      kind: 'place_load_m0';
      memberId: string;
      loadId: string;
      val: number;
      moved: boolean;
    }
  | {
      kind: 'place_scale_w';
      memberId: string;
      loadId: string;
      startClientX: number;
      startClientY: number;
      origW1: number;
      origW2: number;
      moved: boolean;
    }
  | {
      kind: 'place_scale_node';
      subKind: 'scale_node_fy' | 'scale_node_fx' | 'scale_node_mz';
      nodeId: string;
      startClientX: number;
      startClientY: number;
      origVal: number;
      moved: boolean;
    }
  | {
      kind: 'drop_palette_load';
      loadTool: 'load_p' | 'load_w' | 'load_m0' | 'load_fy' | 'load_fx' | 'load_mz';
      val: number;
      moved: boolean;
      startClientX?: number;
      startClientY?: number;
      fromDropdown?: boolean;
    };
