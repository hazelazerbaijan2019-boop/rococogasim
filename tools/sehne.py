"""blender -b --factory-startup --python sehne.py -- tel|pc miqyas% nümunə k0,k1,... — kadrlar ~/rococco-render/<ad>/NN.png"""
import bpy, sys, math, os
from mathutils import Vector
A = sys.argv[sys.argv.index('--')+1:]; NAME, PCT, SPP, FR = A[0], int(A[1]), int(A[2]), [int(v) for v in A[3].split(',')]
W = os.path.expanduser('~/rococco-render'); NP, NC = 26, 22      # NP: süd + loqo kadrları, NC: kamera kadrları
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; D = bpy.data
def mat(n, col, rough, metal=0, **k):
    m = D.materials.new(n); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = (*col, 1); b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal
    for a, v in k.items(): b.inputs[a.replace('_', ' ')].default_value = v
    return m, b
def mesh(n, v, f, m, sub=0):
    d = D.meshes.new(n); d.from_pydata(v, [], f); d.update(); o = D.objects.new(n, d); sc.collection.objects.link(o); d.materials.append(m)
    for p in d.polygons: p.use_smooth = True
    if sub: s = o.modifiers.new('s', 'SUBSURF'); s.levels = s.render_levels = sub
    return o
def lathe(n, P, m, seg=64, sub=1):
    v = [(r*math.cos(2*math.pi*j/seg), r*math.sin(2*math.pi*j/seg), z) for r, z in P for j in range(seg)]
    f = [(i*seg+j, i*seg+(j+1) % seg, (i+1)*seg+(j+1) % seg, (i+1)*seg+j) for i in range(len(P)-1) for j in range(seg)]
    return mesh(n, v, f, m, sub)
por, _ = mat('cini', (.86, .82, .76), .12, Coat_Weight=1, Coat_Roughness=.02)
lathe('fincan', [(.001, .16), (.40, .16), (.42, .12), (.50, .12), (.53, .17), (.72, .32), (.87, .55), (.955, .85), (.99, 1.15), (1.005, 1.36), (.995, 1.395), (.965, 1.395), (.945, 1.36), (.93, 1.1), (.86, .7), (.6, .34), (.001, .28)], por)
lathe('nelbeki', [(.001, .03), (.62, .03), (.66, 0), (.76, 0), (.80, .05), (1.2, .13), (1.62, .27), (1.70, .32), (1.70, .345), (1.66, .345), (1.2, .20), (.78, .115), (.70, .13), (.62, .115), (.001, .115)], por)
c = D.curves.new('qulp', 'CURVE'); c.dimensions = '3D'; c.bevel_depth = .088; c.bevel_resolution = 6; c.resolution_u = 20; c.materials.append(por); s = c.splines.new('BEZIER'); s.bezier_points.add(3)
for b, p in zip(s.bezier_points, [(.93, 0, 1.13), (1.34, 0, 1.16), (1.40, 0, .74), (.80, 0, .47)]): b.co = p; b.handle_left_type = b.handle_right_type = 'AUTO'
o = D.objects.new('qulp', c); o.rotation_euler[2] = math.radians(-24); sc.collection.objects.link(o)
# qəhvənin üzü
cm, cb = mat('qehve', (1, 1, 1), .3, Coat_Weight=.8, Coat_Roughness=.045); nt = cm.node_tree; ti = nt.nodes.new('ShaderNodeTexImage'); nt.links.new(ti.outputs[0], cb.inputs['Base Color'])
bu = nt.nodes.new('ShaderNodeBump'); bu.inputs['Strength'].default_value = .10; bu.inputs['Distance'].default_value = .01; nt.links.new(ti.outputs[0], bu.inputs['Height']); nt.links.new(bu.outputs[0], cb.inputs['Normal'])
R = .938; n = 192; rr = [.04, .3, .6, .8, .86, .885, .90, .912, .922, .931, .938]; v = [(0, 0, 0)]+[(q*math.cos(2*math.pi*j/n), q*math.sin(2*math.pi*j/n), .035*max(0, (q-.86)/.078)**2) for q in rr for j in range(n)]  # kənarda menisk: maye divara qalxır, işığı tutur
face = mesh('uz', v, [(0, j+1, (j+1) % n+1) for j in range(n)]+[(1+i*n+j, 1+(i+1)*n+j, 1+(i+1)*n+(j+1) % n, 1+i*n+(j+1) % n) for i in range(len(rr)-1) for j in range(n)], cm); face.location.z = 1.27
uv = face.data.uv_layers.new(); [setattr(uv.data[l.index], 'uv', (.5+v[l.vertex_index][0]/R/2, .5+v[l.vertex_index][1]/R/2)) for l in face.data.loops]
# süd qabı + axın
st, _ = mat('polad', (.66, .63, .59), .12, 1); sg = 64
jug = lathe('qab', [(.001, 0), (.62, 0), (.68, .05), (.70, .3), (.66, .8), (.56, 1.25), (.55, 1.5), (.60, 1.72), (.575, 1.72), (.53, 1.5), (.54, 1.25), (.64, .8), (.67, .3), (.6, .06), (.001, .05)], st, sg)
ic, _ = mat('poladIci', (.55, .50, .45), .5, .35); jug.data.materials.append(ic)      # içi tutqun: qara əks olmasın
for q in jug.data.polygons: q.material_index = int(q.index >= 8*sg)
for q in jug.data.vertices:
    a = math.atan2(q.co.y, q.co.x); w = math.exp(-((a+math.pi/2)/.30)**2)*max(0, (q.co.z-1.2)/.52)
    q.co.x *= 1-.35*w; q.co.y -= .34*w; q.co.z += .05*w
milk, _ = mat('sud', (.93, .86, .75), .22, Subsurface_Weight=.25)
sd = lathe('sudIci', [(.001, 1.38), (.52, 1.38)], milk, sg, 0); sd.parent = jug
c = D.curves.new('axin', 'CURVE'); c.dimensions = '3D'; c.bevel_depth = 1; c.bevel_resolution = 12; c.resolution_u = 32; c.materials.append(milk); s = c.splines.new('BEZIER'); s.bezier_points.add(3); strm = D.objects.new('axin', c); sc.collection.objects.link(strm); SP = s.bezier_points
# masa + arxa plan
wm, wb = mat('taxta', (.2, .1, .05), .6, Specular_IOR_Level=.25); nt = wm.node_tree; N = nt.nodes.new; K = nt.links.new
tc, mp, w1, n1, cr, bp = N('ShaderNodeTexCoord'), N('ShaderNodeMapping'), N('ShaderNodeTexNoise'), N('ShaderNodeTexNoise'), N('ShaderNodeValToRGB'), N('ShaderNodeBump')
mp.inputs['Scale'].default_value = (.16, 2.1, 1); mp.inputs['Rotation'].default_value[2] = .12; K(tc.outputs['Object'], mp.inputs[0]); K(mp.outputs[0], w1.inputs['Vector']); w1.inputs['Scale'].default_value = 1.5; w1.inputs['Detail'].default_value = 9; w1.inputs['Distortion'].default_value = 1.1
e = cr.color_ramp.elements; e[0].position = .3; e[0].color = (.030, .012, .006, 1); e[1].position = .72; e[1].color = (.20, .085, .034, 1); x = e.new(.5); x.color = (.092, .037, .015, 1)
K(w1.outputs[0], cr.inputs[0]); K(w1.outputs[0], bp.inputs['Height']); bp.inputs['Strength'].default_value = .12
mp2, n2, mx = N('ShaderNodeMapping'), N('ShaderNodeTexNoise'), N('ShaderNodeMix'); mp2.inputs['Scale'].default_value = (.9, 34, 1); mp2.inputs['Rotation'].default_value[2] = .12; n2.inputs['Scale'].default_value = 1.6; n2.inputs['Detail'].default_value = 6  # narın damar
mx.data_type = 'RGBA'; mx.blend_type = 'MULTIPLY'; mx.inputs[0].default_value = .75; r2 = N('ShaderNodeValToRGB'); r2.color_ramp.elements[0].position = .36; r2.color_ramp.elements[0].color = (.38, .34, .32, 1); r2.color_ramp.elements[1].position = .56
K(tc.outputs['Object'], mp2.inputs[0]); K(mp2.outputs[0], n2.inputs['Vector']); K(n2.outputs[0], r2.inputs[0]); K(cr.outputs[0], mx.inputs[6]); K(r2.outputs[0], mx.inputs[7]); K(mx.outputs[2], wb.inputs['Base Color']); K(bp.outputs[0], wb.inputs['Normal'])
t = lathe('masa', [(.001, 0), (8.85, 0), (9, -.05), (9.02, -.3), (8.8, -.45)], wm, 128, 0); t.location.y = -.9
bm = D.materials.new('arxa'); bm.use_nodes = True; nt = bm.node_tree; nt.nodes.clear(); em, im, ou = nt.nodes.new('ShaderNodeEmission'), nt.nodes.new('ShaderNodeTexImage'), nt.nodes.new('ShaderNodeOutputMaterial'); im.image = D.images.load(W+'/arxa.png'); im.extension = 'MIRROR'; nt.links.new(im.outputs[0], em.inputs[0]); nt.links.new(em.outputs[0], ou.inputs[0]); em.inputs[1].default_value = 1.1
bg = mesh('arxa', [(-40, 24, -27), (40, 24, -27), (40, 24, .2), (-40, 24, .2)], [(0, 1, 2, 3)], bm); u = bg.data.uv_layers.new(); [setattr(u.data[i], 'uv', p) for i, p in enumerate([(-1.2, -1.75), (1.8, -1.75), (1.8, 1), (-1.2, 1)])]
def area(n, loc, to, size, e, col):
    l = D.lights.new(n, 'AREA'); l.size = size; l.energy = e; l.color = col; o = D.objects.new(n, l); o.location = loc; o.rotation_euler = (Vector(to)-Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); sc.collection.objects.link(o)
area('pencere', (-7, 6, 8), (0, 0, .5), 3, 1500, (1, .87, .70)); area('sag', (8, 1, 5), (0, 0, .5), 3, 420, (1, .62, .33)); area('qabaq', (1, -9, 9), (0, 0, .5), 6, 420, (1, .90, .80))
for i, (x, y) in enumerate([(-1.75, 1.35), (-1.2, 1.35), (-1.75, 1.95), (-1.2, 1.95)]):  # dörd gözlü pəncərənin qəhvədəki əksi
    area(f'eks{i}', (x*1.25, y*1.25, 9.6), (x*.3, y*.3, 1.3), .6, 14, (1, .93, .84)); D.objects[f'eks{i}'].visible_camera = False; D.lights[f'eks{i}'].shape = 'SQUARE'
sc.world = D.worlds.new('w'); sc.world.use_nodes = True; sc.world.node_tree.nodes['Background'].inputs[0].default_value = (.10, .065, .045, 1)
nt = sc.world.node_tree; lp, wx = nt.nodes.new('ShaderNodeLightPath'), nt.nodes.new('ShaderNodeMix'); wx.data_type = 'RGBA'; wx.inputs[6].default_value = (.10, .065, .045, 1); wx.inputs[7].default_value = (.30, .22, .16, 1)  # əkslərdə otaq qapqara görünməsin
nt.links.new(lp.outputs['Is Glossy Ray'], wx.inputs[0]); nt.links.new(wx.outputs[2], nt.nodes['Background'].inputs[0])
cam = D.objects.new('kam', D.cameras.new('kam')); sc.collection.objects.link(cam); sc.camera = cam; cam.data.sensor_fit = 'VERTICAL'; cam.data.angle = math.radians(35); cam.data.dof.use_dof = True; cam.data.dof.aperture_fstop = 1.4; cam.data.clip_end = 200
r = sc.render; r.engine = 'CYCLES'; cy = sc.cycles; cy.samples = SPP; cy.use_denoising = True; cy.use_adaptive_sampling = True; cy.adaptive_threshold = .05; cy.denoising_prefilter = 'FAST'; cy.denoising_quality = 'HIGH'; cy.max_bounces = 5; r.use_persistent_data = True
r.resolution_x, r.resolution_y = (1080, 2012) if NAME == 'tel' else (2560, 1440); r.resolution_percentage = PCT; sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Medium High Contrast'; sc.view_settings.exposure = .22
ease = lambda t: t*t*(3-2*t); os.makedirs(f'{W}/{NAME}', exist_ok=True)
END = (Vector((.45, 2.35, .3)), 17.8, 57) if NAME == 'tel' else (Vector((0, 1.5, .4)), 14, 57)
for f in FR:
    ti.image = D.images.load(f'{W}/tex/k{min(f, NP-1):02d}.png')
    q = f/(NP-1); k = ease(max(0, min(1, (f-NP+1)/NC)))
    # qab gəlir, tökür, gedir
    a = ease(max(0, min(1, q/.14))); b = ease(max(0, min(1, (q-.68)/.24))); vis = a*(1-b)
    jug.location = (.05, 2.95+3*(1-vis), 2.9+.7*(1-vis)); jug.rotation_euler = (math.radians(52*vis+8), 0, 0); jug.hide_render = sd.hide_render = f >= NP-1
    bpy.context.view_layer.update(); tip = jug.matrix_world @ Vector((0, -.80, 1.735)); wob = .02*math.sin(f*2.1); on = .10 < q < .72; strm.hide_render = not on
    end = Vector((wob, .02, 1.24)); mid = Vector((wob*.5, tip.y*.42, 1.24+(tip.z-1.24)*.62)); lo = Vector((wob, tip.y*.10, 1.24+(tip.z-1.24)*.25))
    th = 1 if q > .16 and q < .64 else .55
    for p, co, rd in zip(SP, (tip, mid, lo, end), (.085, .058, .040, .062)): p.co = co; p.radius = rd*th; p.handle_left_type = p.handle_right_type = 'AUTO'
    tg = Vector((0, 0, 1.3)).lerp(END[0], k); dist = 7.5+(END[1]-7.5)*k; th = math.radians(END[2]*k); cam.rotation_euler = (th, 0, 0); cam.location = tg+Vector((0, -math.sin(th), math.cos(th)))*dist
    cam.data.dof.focus_distance = (cam.location-Vector((0, 0, 1.2))).length; r.filepath = f'{W}/{NAME}/{f:02d}.png'; bpy.ops.render.render(write_still=True)
