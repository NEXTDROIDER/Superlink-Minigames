// Procedural block-style runner model. It does not depend on a remote player texture.
function player(gl) {
  const positions=[], normals=[], uvs=[], indices=[];
  const colors=[0,1,2,3]; // skin, red hoodie, blue trousers, dark shoes
  const tileU=i=>(i+0.5)/4;
  function box(cx,cy,cz,sx,sy,sz,color){
    cy += 0.785; // keep the feet aligned with the original ground level
    const x0=cx-sx/2,x1=cx+sx/2,y0=cy-sy/2,y1=cy+sy/2,z0=cz-sz/2,z1=cz+sz/2;
    const faces=[
      {n:[0,0,1],v:[[x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1]]},
      {n:[0,0,-1],v:[[x1,y0,z0],[x0,y0,z0],[x0,y1,z0],[x1,y1,z0]]},
      {n:[1,0,0],v:[[x1,y0,z1],[x1,y0,z0],[x1,y1,z0],[x1,y1,z1]]},
      {n:[-1,0,0],v:[[x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0]]},
      {n:[0,1,0],v:[[x0,y1,z1],[x1,y1,z1],[x1,y1,z0],[x0,y1,z0]]},
      {n:[0,-1,0],v:[[x0,y0,z0],[x1,y0,z0],[x1,y0,z1],[x0,y0,z1]]}
    ];
    for(const f of faces){
      const start=positions.length/3;
      for(const v of f.v){positions.push(...v);normals.push(...f.n);uvs.push(tileU(color),0.5);}
      indices.push(start,start+1,start+2,start,start+2,start+3);
    }
  }
  // Legs, shoes, torso, arms and head; assembled into a visible runner.
  box(-0.13,-0.43,0,0.19,0.55,0.25,2);
  box( 0.13,-0.43,0,0.19,0.55,0.25,2);
  box(-0.13,-0.72,0.035,0.22,0.13,0.34,3);
  box( 0.13,-0.72,0.035,0.22,0.13,0.34,3);
  box(0,0.08,0,0.52,0.62,0.30,1);
  box(-0.34,0.08,0,0.16,0.55,0.22,1);
  box( 0.34,0.08,0,0.16,0.55,0.22,1);
  box(0,0.58,0,0.34,0.34,0.30,0);
  const atlas=document.createElement('canvas');atlas.width=4;atlas.height=1;
  const ctx=atlas.getContext('2d');
  ['#e8ad78','#e53935','#2457b8','#20242d'].forEach((c,i)=>{ctx.fillStyle=c;ctx.fillRect(i,0,1,1);});
  const texture=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,texture);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,atlas);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  return {indices,vertexCount:indices.length,positions,vertexNormals:normals,textureCoordinates:uvs,texture,rotation:0,translate:[0,-0.70,-3.15],type:"mono",jump:0,score:0,speed_y:0.1,jumpboost:false,flyboost:false,jumpheight:-0.15};
}

function player_tick(object, obstacles) {

  var p_right = false;
  var p_left = false;
  if (statusKeys[37] || statusKeys[65]) {
    // A or Left Key

    p_left = true;
    p_right = false;
    statusKeys[37] = false;
    statusKeys[65] = false;

  }
  if (statusKeys[39] || statusKeys[68]) {
    // D or Right Key

    p_left = false;
    p_right = true;
    statusKeys[39] = false;
    statusKeys[68] = false;
  }

  if (p_left == true) {
    if (object.translate[0] == 0.0) {
      object.translate[0] = -1.05;
    } else if (object.translate[0] == 1.05) {
      object.translate[0] = 0.0;
    }
  } else if (p_right == true) {
    if (object.translate[0] == 0.0) {
      object.translate[0] = 1.05;
    } else if (object.translate[0] == -1.05) {
      object.translate[0] = 0.0;
    }
  }

  if (statusKeys[32]) {
    // Space bar
    object.jump = 1;
  }

  if (object.jump == 1) {

    object.speed_y -= 0.005;

    if (object.speed_y < 0) {
      object.speed_y = 0.001;
    }
    object.translate[1] += object.speed_y;

    if (object.translate[1] > object.jumpheight){
      object.translate[1] = object.jumpheight;
    }
  }

  for (let i = 0; i < obstacles.length; ++i) {

    if (obstacles[i].translate[0] == object.translate[0] && obstacles[i].translate[2] + 1.55 > -3.15 && obstacles[i].translate[2] - 1.55 < -3.15) {
      if (object.translate[1] < object.jumpheight && object.jump == 1) {
        object.jump = 1;
      } else {
        object.jump = 0;
      }
      break;
    } else if (object.translate[1] == object.jumpheight) {
      object.jump = -1;
    }
  }

  if(object.translate[1] == object.jumpheight && object.flyboost == true){
    object.jump = 0;
  }

  if (object.jump == -1) {
    object.speed_y += 0.008;
    object.translate[1] -= object.speed_y;

    if (object.translate[1] < -0.7) {
      object.translate[1] = -0.7;
      object.jump = 0;
      object.speed_y = 0.1;
    }
  }

}
