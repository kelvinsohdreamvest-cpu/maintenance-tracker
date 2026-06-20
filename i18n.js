// Simple bilingual dictionary (English / 中文) for the Maintenance Tracker UI.
// Only fixed interface text lives here. User-entered data (condo names, owner
// names, notes, appliance-type values) is never translated.
// Note: "Condo" and "Unit" are kept in English even in Chinese mode.

const DICT = {
  // Brand / common
  brand:            { en: '🏠 Maintenance Tracker', zh: '🏠 Maintenance Tracker' },
  search:           { en: 'Search',        zh: '搜索' },
  clear:            { en: 'Clear',         zh: '清除' },
  save_changes:     { en: 'Save Changes',  zh: '保存修改' },
  cancel:           { en: 'Cancel',        zh: '取消' },
  edit:             { en: 'Edit',          zh: '编辑' },
  del_short:        { en: 'Del',           zh: '删除' },
  delete:           { en: 'Delete',        zh: '删除' },
  view:             { en: 'View',          zh: '查看' },
  open:             { en: 'Open',          zh: '打开' },
  back:             { en: 'Back',          zh: '返回' },
  notes:            { en: 'Notes',         zh: '备注' },

  // Nav
  nav_dashboard:        { en: 'Dashboard',       zh: '主页' },
  nav_condos:           { en: 'Condos',          zh: 'Condo' },
  nav_activity:         { en: 'Activity Log',    zh: '操作记录' },
  nav_appliance_types:  { en: 'Appliance Types', zh: '电器类型' },
  nav_users:            { en: 'Users',           zh: '用户' },
  logout:               { en: 'Logout',          zh: '登出' },

  // Login
  login_subtitle:   { en: 'Internal staff login',        zh: '内部员工登入' },
  username:         { en: 'Username',                    zh: '用户名' },
  password:         { en: 'Password',                    zh: '密码' },
  login_btn:        { en: 'Log In',                      zh: '登入' },
  err_login:        { en: 'Wrong username or password.', zh: '用户名或密码错误。' },

  // Dashboard
  dashboard:        { en: 'Dashboard',       zh: '主页' },
  browse_condos:    { en: 'Browse Condos',   zh: '浏览 Condo' },
  total_condos:     { en: 'Total Condos',    zh: 'Condo 总数' },
  total_units:      { en: 'Total Units',     zh: 'Unit 总数' },
  total_appliances: { en: 'Total Appliances',zh: '电器总数' },
  need_attention:   { en: 'Need Attention',  zh: '需要注意' },
  needs_attention_heading: { en: '⚠️ Needs Attention', zh: '⚠️ 需要注意' },
  needs_attention_sub: { en: '(overdue or no service record)', zh: '（已过期或没有保养记录）' },
  all_up_to_date:   { en: 'All appliances are up to date! 🎉', zh: '所有电器都是最新的！🎉' },
  col_unit:         { en: 'Unit',            zh: 'Unit' },
  col_room:         { en: 'Room',            zh: '房间' },
  col_appliance:    { en: 'Appliance',       zh: '电器' },
  col_last_service: { en: 'Last Service',    zh: '上次保养' },
  col_next_service: { en: 'Next Service',    zh: '下次保养' },
  add_record:       { en: '+ Record',        zh: '+ 加记录' },
  never:            { en: 'Never',           zh: '从未' },

  // Status badges
  st_overdue:        { en: 'Overdue',        zh: '已过期' },
  st_never_serviced: { en: 'Never Serviced', zh: '从未保养' },
  st_due_soon:       { en: 'Due Soon',       zh: '快到期' },
  st_due_soon2:      { en: 'Due soon',       zh: '快到期' },
  st_ok:             { en: 'OK',             zh: '正常' },
  st_no_record:      { en: 'No record',      zh: '无记录' },

  // Condos
  condos:           { en: 'Condos',          zh: 'Condo' },
  add_condo:        { en: '+ Add Condo',     zh: '+ 新增 Condo' },
  add_first_condo:  { en: '+ Add First Condo', zh: '+ 新增第一个 Condo' },
  no_condos:        { en: 'No condos yet.',  zh: '还没有 Condo。' },
  search_condo:     { en: 'Search condo name...', zh: '搜索 Condo 名称…' },
  condo_name:       { en: 'Condo Name',      zh: 'Condo 名称' },
  col_units:        { en: 'Units',           zh: 'Unit' },
  col_appliances:   { en: 'Appliances',      zh: '电器' },
  units_count:      { en: 'units',           zh: '个 Unit' },
  appliances_count: { en: 'appliances',      zh: '件电器' },
  new_condo:        { en: 'New Condo',       zh: '新 Condo' },
  edit_condo:       { en: 'Edit Condo',      zh: '编辑 Condo' },
  add_condo_h1:     { en: 'Add Condo',       zh: '新增 Condo' },
  condo_name_req:   { en: 'Condo Name *',    zh: 'Condo 名称 *' },
  delete_condo:     { en: 'Delete Condo',    zh: '删除 Condo' },
  err_condo_name:   { en: 'Condo name is required.', zh: '请填 Condo 名称。' },
  confirm_del_condo:{ en: 'Delete this condo and ALL its units, rooms, appliances and records?', zh: '删除这个 Condo 以及它所有的 Unit、房间、电器和记录？' },

  // Condo detail
  add_unit:         { en: '+ Add Unit',       zh: '+ 新增 Unit' },
  add_unit_h1:      { en: 'Add Unit',         zh: '新增 Unit' },
  add_first_unit:   { en: '+ Add First Unit', zh: '+ 新增第一个 Unit' },
  no_units:         { en: 'No units in this condo yet.', zh: '这个 Condo 还没有 Unit。' },
  search_unit:      { en: 'Search unit, block, owner...', zh: '搜索 Unit、栋、屋主…' },
  col_block:        { en: 'Block',            zh: '栋' },
  col_owner:        { en: 'Owner',            zh: '屋主' },
  col_behavior:     { en: 'Behavior',         zh: '屋主态度' },
  col_rooms:        { en: 'Rooms',            zh: '房间' },
  rooms_count:      { en: 'rooms',            zh: '个房间' },

  // Owner behavior (value stays English in DB)
  behavior_Casual:        { en: '😎 Casual',        zh: '😎 随和' },
  behavior_Cooperative:   { en: '👍 Cooperative',   zh: '👍 配合' },
  behavior_Strict:        { en: '🤐 Strict',        zh: '🤐 严格' },
  behavior_Difficult:     { en: '😤 Difficult',     zh: '😤 难搞' },
  behavior_NotContacted:  { en: '❓ Not Contacted',  zh: '❓ 未联络' },

  // Unit form
  new_unit:         { en: 'New Unit',         zh: '新 Unit' },
  edit_unit:        { en: 'Edit Unit',        zh: '编辑 Unit' },
  add_unit_to:      { en: 'Add Unit to',      zh: '新增 Unit 到' },
  unit_no_req:      { en: 'Unit / House No. *', zh: 'Unit / 门牌号 *' },
  block_phase:      { en: 'Block / Phase',    zh: '栋 / 期' },
  owner_name:       { en: 'Owner Name',       zh: '屋主名字' },
  owner_behavior:   { en: 'Owner Behavior',   zh: '屋主态度' },
  not_set:          { en: '-- Not Set --',    zh: '-- 未设定 --' },
  delete_unit:      { en: 'Delete Unit',      zh: '删除 Unit' },
  err_unit_name:    { en: 'Unit name is required.', zh: '请填 Unit 名称。' },
  confirm_del_unit: { en: 'Delete this unit and ALL its rooms, appliances and records?', zh: '删除这个 Unit 以及它所有的房间、电器和记录？' },

  // Unit detail
  owner_label:      { en: 'Owner:',           zh: '屋主：' },
  add_room:         { en: '+ Add Room',       zh: '+ 新增房间' },
  add_first_room:   { en: '+ Add First Room', zh: '+ 新增第一个房间' },
  no_rooms:         { en: 'No rooms added yet.', zh: '还没有房间。' },
  rooms_heading:    { en: 'Rooms',            zh: '房间' },
  col_room_name:    { en: 'Room Name',        zh: '房间名称' },
  items_count:      { en: 'items',            zh: '件' },
  confirm_del_room_short: { en: 'Delete this room and all appliances?', zh: '删除这个房间和它所有的电器？' },

  // Room form
  new_room:         { en: 'New Room',         zh: '新房间' },
  edit_room:        { en: 'Edit Room',        zh: '编辑房间' },
  add_room_h1:      { en: 'Add Room',         zh: '新增房间' },
  room_name_req:    { en: 'Room Name *',      zh: '房间名称 *' },
  type:             { en: 'Type',             zh: '类型' },
  room_type_normal: { en: 'Normal Room',      zh: '普通房间' },
  room_type_common: { en: 'Common Area',      zh: '公共区域' },
  delete_room:      { en: 'Delete Room',      zh: '删除房间' },
  err_room_name:    { en: 'Room name is required.', zh: '请填房间名称。' },
  confirm_del_room: { en: 'Delete this room and ALL appliances in it?', zh: '删除这个房间以及里面所有的电器？' },

  // Room detail
  in_unit:          { en: 'in',               zh: '在' },
  add_appliance:    { en: '+ Add Appliance',  zh: '+ 新增电器' },
  add_appliance_h1: { en: 'Add Appliance',    zh: '新增电器' },
  add_first_appliance: { en: '+ Add First Appliance', zh: '+ 新增第一件电器' },
  no_appliances_room: { en: 'No appliances in this room yet.', zh: '这个房间还没有电器。' },
  appliances_heading: { en: 'Appliances',     zh: '电器' },
  col_type:         { en: 'Type',             zh: '类型' },
  col_brand_model:  { en: 'Brand / Model',    zh: '品牌 / 型号' },
  history:          { en: 'History',          zh: '记录' },
  add_service_short:{ en: '+ Service',        zh: '+ 保养' },

  // Appliance form
  new_appliance:    { en: 'New Appliance',    zh: '新电器' },
  edit_appliance:   { en: 'Edit Appliance',   zh: '编辑电器' },
  add_appliance_to: { en: 'Add Appliance to', zh: '新增电器到' },
  appliance_type_req: { en: 'Appliance Type *', zh: '电器类型 *' },
  select_type:      { en: '-- Select Type --', zh: '-- 选择类型 --' },
  field_brand:      { en: 'Brand',            zh: '品牌' },
  model:            { en: 'Model',            zh: '型号' },
  purchase_date:    { en: 'Purchase Date',    zh: '购买日期' },
  err_appliance_type: { en: 'Appliance type is required.', zh: '请选电器类型。' },
  confirm_del_appliance: { en: 'Delete this appliance and all its service records?', zh: '删除这件电器以及它所有的保养记录？' },

  // Appliance detail
  add_service_record: { en: '+ Add Service Record', zh: '+ 新增保养记录' },
  documents:        { en: '📎 Documents',     zh: '📎 文件' },
  no_documents:     { en: 'No receipts or warranty cards uploaded yet.', zh: '还没上传收据或保修卡。' },
  document_type:    { en: 'Document Type',    zh: '文件类型' },
  file_label:       { en: 'File (photo or PDF)', zh: '文件（照片或 PDF）' },
  doc_receipt:      { en: 'Receipt',          zh: '收据' },
  doc_warranty:     { en: 'Warranty Card',    zh: '保修卡' },
  upload:           { en: 'Upload',           zh: '上传' },
  confirm_del_doc:  { en: 'Delete this document?', zh: '删除这份文件？' },
  service_history:  { en: 'Service History',  zh: '保养记录' },
  col_service_date: { en: 'Service Date',     zh: '保养日期' },
  col_issue:        { en: 'Issue / Work Done',zh: '问题 / 做了什么' },
  col_action:       { en: 'Action Taken',     zh: '处理方法' },
  col_technician:   { en: 'Technician',       zh: '师傅' },
  col_cost_rm:      { en: 'Cost (RM)',        zh: '费用 (RM)' },
  no_service_records: { en: 'No service records yet.', zh: '还没有保养记录。' },
  add_first_record: { en: 'Add First Record', zh: '加第一笔记录' },
  purchased:        { en: 'Purchased:',       zh: '购买日期：' },
  confirm_del_record: { en: 'Delete this record?', zh: '删除这笔记录？' },

  // Service form
  new_service_record: { en: 'New Service Record', zh: '新保养记录' },
  edit_service_record:{ en: 'Edit Service Record',zh: '编辑保养记录' },
  add_service_record_h1: { en: 'Add Service Record', zh: '新增保养记录' },
  edit_record:      { en: 'Edit Record',      zh: '编辑记录' },
  service_date_req: { en: 'Service Date *',   zh: '保养日期 *' },
  next_service_date:{ en: 'Next Service Date',zh: '下次保养日期' },
  issue_label:      { en: 'Issue / Problem Found', zh: '问题 / 发现的状况' },
  action_label:     { en: 'Action Taken / Work Done', zh: '处理方法 / 做了什么' },
  technician_label: { en: 'Technician / Company', zh: '师傅 / 公司' },
  cost_rm_label:    { en: 'Cost (RM)',        zh: '费用 (RM)' },
  additional_notes: { en: 'Additional Notes', zh: '其他备注' },
  save_record:      { en: 'Save Record',      zh: '保存记录' },
  ph_issue:         { en: 'Describe the problem or reason for service...', zh: '描述问题或保养原因…' },
  ph_action:        { en: 'What was done, parts replaced, etc.', zh: '做了什么、换了什么零件等…' },
  ph_technician:    { en: 'e.g. ABC Aircond Service', zh: '例如 ABC 冷气服务' },
  ph_notes:         { en: 'Any other notes...', zh: '其他备注…' },
  err_service_date: { en: 'Service date is required.', zh: '请填保养日期。' },

  // Activity log
  activity_log:     { en: 'Activity Log',     zh: '操作记录' },
  search_activity:  { en: 'Search by person, action, or item...', zh: '搜索人、动作或项目…' },
  col_when:         { en: 'When',             zh: '时间' },
  col_who:          { en: 'Who',              zh: '谁' },
  col_action_log:   { en: 'Action',           zh: '动作' },
  col_logtype:      { en: 'Type',             zh: '类型' },
  col_item:         { en: 'Item',             zh: '项目' },
  col_detail:       { en: 'Detail',           zh: '详情' },
  act_created:      { en: 'created',          zh: '新增' },
  act_edited:       { en: 'edited',           zh: '修改' },
  act_deleted:      { en: 'deleted',          zh: '删除' },
  no_activity:      { en: 'No activity recorded yet.', zh: '还没有任何操作记录。' },
  activity_footer:  { en: 'Showing the most recent 300 entries.', zh: '显示最近 300 条记录。' },

  // Users
  users:            { en: 'Users',            zh: '用户' },
  add_user:         { en: '+ Add User',       zh: '+ 新增用户' },
  col_full_name:    { en: 'Full Name',        zh: '全名' },
  col_role:         { en: 'Role',             zh: '角色' },
  col_status:       { en: 'Status',           zh: '状态' },
  role_admin:       { en: 'admin',            zh: '管理员' },
  role_staff:       { en: 'staff',            zh: '员工' },
  status_active:    { en: 'active',           zh: '启用' },
  status_disabled:  { en: 'disabled',         zh: '停用' },

  // User form
  new_user:         { en: 'New User',         zh: '新用户' },
  edit_user:        { en: 'Edit User',        zh: '编辑用户' },
  add_user_h1:      { en: 'Add User',         zh: '新增用户' },
  full_name:        { en: 'Full Name',        zh: '全名' },
  role:             { en: 'Role',             zh: '角色' },
  role_staff_opt:   { en: 'Staff (can edit data)', zh: '员工（可编辑资料）' },
  role_admin_opt:   { en: 'Admin (can manage users)', zh: '管理员（可管理用户）' },
  status:           { en: 'Status',           zh: '状态' },
  status_active_opt:{ en: 'Active',           zh: '启用' },
  status_disabled_opt: { en: 'Disabled',      zh: '停用' },
  pwd_new_optional: { en: 'New Password (leave blank to keep current)', zh: '新密码（留空则不改）' },
  pwd_required:     { en: 'Password *',       zh: '密码 *' },
  ph_pwd_set:       { en: 'Set a password',   zh: '设定密码' },
  ph_pwd_keep:      { en: 'Leave blank to keep unchanged', zh: '留空则不改' },
  err_user_req:     { en: 'Username and password are required.', zh: '用户名和密码都要填。' },
  err_user_exists:  { en: 'That username already exists.', zh: '这个用户名已经存在。' },

  // Appliance types
  appliance_types:  { en: 'Appliance Types',  zh: '电器类型' },
  add_new_type:     { en: 'Add New Type',     zh: '新增类型' },
  add_btn:          { en: '+ Add',            zh: '+ 新增' },
  ph_new_type:      { en: 'e.g. Kettle, Vacuum, TV', zh: '例如 Kettle、Vacuum、TV' },
  in_use:           { en: 'In Use',           zh: '使用中' },
  err_type_exists:  { en: 'That type already exists.', zh: '这个类型已经存在。' },
  confirm_del_type: { en: 'Remove this type from the dropdown? Existing appliances keep their type.', zh: '把这个类型从下拉选单移除？已经用了这个类型的电器不受影响。' },
  type_note:        { en: 'Deleting a type only removes it from the dropdown. Appliances already saved with that type are not affected.', zh: '删除类型只是把它从下拉选单移除。已经用了这个类型的电器不受影响。' },

  // Change password
  change_my_password: { en: 'Change My Password', zh: '修改我的密码' },
  current_password: { en: 'Current Password', zh: '当前密码' },
  new_password:     { en: 'New Password',     zh: '新密码' },
  change_password_btn: { en: 'Change Password', zh: '修改密码' },
  pwd_changed_ok:   { en: 'Password changed successfully.', zh: '密码修改成功。' },
  err_pwd_wrong:    { en: 'Current password is wrong.', zh: '当前密码错误。' },
  err_pwd_short:    { en: 'New password must be at least 4 characters.', zh: '新密码至少要 4 个字符。' },
};

function translate(key, lang) {
  const e = DICT[key];
  if (!e) return key; // unknown key → return as-is (safe)
  return e[lang] || e.en;
}

module.exports = { DICT, translate };
