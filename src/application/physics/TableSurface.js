import { Box3, Vector3 } from "three";
import { PropEntity } from "../../domain/entity/PropEntity.js";

/** Supported props collide in 3D without creating extra floor-level walls. */
export class TableSurface {
  constructor(table) {
    this.table = table;
    this.items = new Map();
    table.userData.surface = this;
  }
  bounds(mesh) {
    const e = mesh.userData.entity;
    e.syncBoundsFromMesh();
    return e.collider.localBox.clone().applyMatrix4(e.collider.matrixWorld);
  }
  place(mesh,x,z) {
    const support = new Box3().setFromObject(this.table);
    const entity = new PropEntity({meshRoot:mesh, domain:"indoor", category:"tableware", isSolid:false,
      parentEntity:this.table.userData.entity});
    const box = this.bounds(mesh);
    const origin = mesh.getWorldPosition(new Vector3());
    const dest = new Vector3(x,origin.y+support.max.y-box.min.y,z);
    mesh.position.copy(mesh.parent.worldToLocal(dest));
    if (!this.fits(mesh)) throw new Error("No clear tabletop space for " + mesh.name);
    this.items.set(mesh,this.bounds(mesh));
    if (this.table.userData.entity?.physicsWorld) entity.attachPhysics(this.table.userData.entity.physicsWorld);
    return mesh;
  }
  fits(mesh,from=null) {
    const b=this.bounds(mesh);
    if(from) b.union(from);
    const top=new Box3().setFromObject(this.table);
    if (b.min.x<top.min.x || b.max.x>top.max.x || b.min.z<top.min.z || b.max.z>top.max.z || b.min.y<top.max.y-.0001) return false;
    b.expandByScalar(.004);
    for(const [item,box] of this.items) {
      if (item!==mesh && item.visible && !item.userData.cleared && b.intersectsBox(box)) return false;
    }
    return true;
  }
  /** Validate the swept volume including any hover enlargement before committing. */
  slide(mesh,target,scale,alpha) {
    const previous=mesh.position.clone(), size=mesh.scale.x;
    const oldBox=this.items.get(mesh);
    mesh.position.lerp(target,alpha);
    mesh.scale.setScalar(scale);
    if (!this.fits(mesh,oldBox)) {
      mesh.position.copy(previous);
      mesh.scale.setScalar(size);
      this.bounds(mesh);
      return false;
    }
    this.items.set(mesh,this.bounds(mesh));
    return true;
  }
}
