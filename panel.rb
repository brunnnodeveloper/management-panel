# backtick_javascript: true
TABS = ['Visão geral','Operações','Unidades','Categorias','Produtos','Estoque','QR da unidade','Residências','Pedidos','Pagamentos','Acessos','Auditoria','Minha conta']
# Rows use immutable IDs as foreign keys. Amounts are integer centavos.
FIELDS = {
  1 => ['Nome da operação'], 2 => ['Nome da unidade',1],
  3 => ['Nome da categoria'],
  4 => ['Produto',2,3,'Preço (R$)','Quantidade','Estoque mínimo','Restrição'],
  7 => ['Residência',2], 8 => [4,'Quantidade','Idade verificada','Pagamento'],
  10 => [7,'Tipo de acesso'], 12 => ['Empresa','Responsável']
}
@tab = 0
@data = `JSON.parse(localStorage.getItem("rf1") || "null") || []`
if @data.empty?
  @data = Array.new(13) { [] }
  @data[1] << [1,'RF WALLMARKET']
  @data[2] << [2,'Matriz',1]
  @data[12] << [3,'RF WALLMARKET','Administrador']
end

def current
  @tab
end

def h(value)
  `escapeText(#{value})`
end

def cash(amount)
  `brl(#{amount})`
end

def icon(i)
  `icon(#{i})`
end

def button(action,label,style='')
  %Q(<button type="button" class="#{style}" data-act="#{action}">#{label}</button>)
end

def find(group,id)
  @data[group].find { |item| item[0] == id }
end

def name(group,id)
  h(find(group,id)[1])
end

def low
  @data[4].select { |item| item[5] <= item[6] }
end

def row(title,detail,right='')
  %Q(<div class="row"><div><b>#{title}</b><small>#{detail}</small></div>#{right}</div>)
end

def empty(message,i)
  %Q(<div class="empty"><i>#{icon(i)}</i><p>#{message}</p></div>)
end

def order_row(o)
  action = o[4] == 'Pendente' ? button("pay:#{o[0]}",'Receber') + ' · ' + button("cancel:#{o[0]}",'Cancelar') : ''
  row("#{o[2]} × #{h(o[6])}", "#{h(o[5])} · #{o[4]}", "<div>#{cash(o[3])}<br>#{action}</div>")
end

def panel(title,target,body)
  %Q(<section><div class="heading"><h2>#{title}</h2>#{button("tab:#{target}",'Ver todos →')}</div>#{body}</section>)
end

def overview
  paid = @data[8].select { |o| o[4] == 'Pago' }.map { |o| o[3] }.sum
  cards = [1,2,4,8,7,9].each_with_index.map do |group,i|
    label = i == 5 ? 'Receita paga' : TABS[group]
    count = i == 5 ? cash(paid) : @data[group].length
    button("tab:#{group}","<span>#{icon(i)}</span><b>#{count}</b><small>#{label}</small>",'card')
  end.join
  orders = @data[8].reverse.first(4).map { |o| order_row(o) }.join
  stock = low.first(4).map { |p| row(h(p[1]),name(2,p[2]),"#{p[5]} un.") }.join
  blocks = @data[11].reverse.select { |a| a[1].start_with?('Bloqueio 18+') }
  warnings = blocks.first(4).map { |a| row(h(a[1]),a[2]) }.join
  orders = empty('Nenhum pedido registrado.',3) if orders.empty?
  stock = empty('Nenhum alerta de estoque.',2) if stock.empty?
  warnings = empty('Nenhum bloqueio registrado.',6) if warnings.empty?
  %Q(<div class="grid">#{cards}</div><div class="panels">
    #{panel('Pedidos recentes',8,orders)}
    #{panel('Estoque baixo',5,stock)}
    <div class="wide">#{panel('Bloqueios por idade',11,warnings)}</div></div>)
end

def listing
  group = {5=>4,6=>2,9=>8}.fetch(@tab,@tab)
  rows = @data[group].reverse.map do |r|
    id = r[0]
    edit = button("edit:#{id}",'Editar')
    case @tab
    when 1,3 then row(h(r[1]),TABS[@tab],edit)
    when 2,7 then row(h(r[1]),name(@tab == 2 ? 1 : 2,r[2]),edit)
    when 4,5
      detail = "#{name(2,r[2])} · #{name(3,r[3])} · #{cash(r[4])} · #{r[7]}"
      detail += "<br>#{r[5]} un. · mínimo #{r[6]}"
      detail += ' · Repor' if r[5] <= r[6]
      row(h(r[1]),detail,button("edit:#{id}",@tab == 5 ? 'Ajustar' : 'Editar'))
    when 6
      row(h(r[1]),"RF-UNIDADE-#{id}",button("qr:#{id}",'Mostrar QR'))
    when 8,9 then order_row(r)
    when 10 then row(name(7,r[1]),"#{r[2]} · #{r[3]}")
    when 11 then row(h(r[1]),"#{r[2]} · #{h(r[3])}")
    when 12 then row(h(r[1]),h(r[2]),edit)
    end
  end.join
  rows = empty('Nenhum registro por enquanto.',3) if rows.empty?
  "<section>#{rows}</section>"
end

def render
  nav = (0..11).map { |i| button("tab:#{i}",TABS[i],i == @tab ? 'active' : '') }.join
  account = icon(7) + 'Minha conta'
  action = if [0,8,9].include?(@tab)
    button('new:8','＋ Pedido','action gold')
  elsif FIELDS.key?(@tab) && @tab != 12
    button("new:#{@tab}",'＋ Adicionar','action gold')
  else
    button('tab:0','← Início','link')
  end
  company = h(@data[12][0][1])
  html = %Q(<div class="title"><div><h1>#{TABS[@tab]}</h1><p>#{company} · Gestão local</p></div>#{action}</div>)
  html += @tab == 0 ? overview : listing
  html += '<p>Perfil local. Os dados ficam somente neste aparelho. Desinstalar apaga os registros.</p>' if @tab == 12
  `el('nav').innerHTML=#{nav}; el('#account').innerHTML=#{account}; el('main').innerHTML=#{html};
   var activeTab=el('nav .active'); if(activeTab) el('nav').scrollLeft=activeTab.offsetLeft-el('nav').offsetLeft-16;
   window.scrollTo(0,0)`
end

def popup(title,content)
  html = %Q(<div class="heading"><h2>#{title}</h2>#{button('close','Fechar','link')}</div>#{content}<p role="alert"></p>)
  `modal(#{html})`
end

def editor(group,id)
  @group = group
  @item = find(group,id)
  fields = ''
  FIELDS[group].each_with_index do |field,i|
    value = @item ? @item[i+1] : ''
    label = field
    choices = []
    if field.is_a?(Integer)
      if @data[field].empty?
        popup('Falta um cadastro',"<div>Cadastre primeiro em #{TABS[field]}.</div>" + button("tab:#{field}","Abrir #{TABS[field]}",'action gold'))
        return
      end
      label = TABS[field]
      choices = @data[field].map do |r|
        text = h(r[1])
        text += " · #{name(2,r[2])}" if [4,7].include?(field)
        text += " · #{cash(r[4])} · #{r[5]} un." if field == 4
        [r[0],text]
      end
    else
      options = {'Restrição'=>['Livre','18+'],'Idade verificada'=>['Não','Sim'],'Pagamento'=>['Pendente','Pago'],'Tipo de acesso'=>['Entrada','Saída']}
      choices = options.fetch(field,[]).map { |v| [v,v] }
    end
    if choices.empty?
      attrs = 'maxlength="70"'
      if ['Quantidade','Estoque mínimo'].include?(field)
        attrs = %Q(type="number" min="#{group == 8 ? 1 : 0}" max="999999" inputmode="numeric")
      elsif field == 'Preço (R$)'
        attrs = 'inputmode="decimal" maxlength="10"'
        value = (value / 100.0).to_s.tr('.',',') if @item
      end
      input = %Q(<input name="f#{i}" required #{attrs} value="#{h(value)}">)
    else
      opts = choices.map { |k,v| %Q(<option value="#{k}" #{k == value ? 'selected' : ''}>#{v}</option>) }.join
      input = %Q(<select name="f#{i}">#{opts}</select>)
    end
    fields += "<label>#{label}#{input}</label>"
  end
  popup(TABS[group],fields+'<button class="action gold">Salvar</button>')
end

def error(message)
  `el('form p').textContent=#{message}`
end

def save(message)
  @data[11] << [`Date.now()`,message,`now()`,@data[12][0][2]]
  `try { localStorage.setItem('rf1',JSON.stringify(#{@data})) }
   catch(e){alert('Falha ao salvar. Verifique o espaço disponível.');location.reload();return;}
   dialog.close()`
  render
end

def submit(v)
  return error('Preencha todos os campos.') if v.any?(&:empty?)
  g = @group
  id = @item ? @item[0] : `Date.now()`
  FIELDS[g].each_with_index { |f,i| v[i] = v[i].to_i if f.is_a?(Integer) }
  details = v[0].to_s
  if g == 4
    return error('Informe um preço válido com até duas casas decimais.') unless v[3].match?(/^[0-9]{1,7}([.,][0-9]{1,2})?$/)
    v[3] = (v[3].tr(',','.').to_f * 100).round
    v[4] = v[4].to_i
    v[5] = v[5].to_i
    details += " · saldo #{v[4]}"
  elsif g == 8
    p = find(4,v[0])
    qty = v[1].to_i
    if p[7] == '18+' && v[2] != 'Sim'
      save("Bloqueio 18+ · #{p[1]}")
      popup('Venda bloqueada','Confirme a maioridade para vender este produto.')
      return
    end
    return error('Quantidade indisponível no estoque.') if qty < 1 || qty > p[5]
    p[5] -= qty
    v = [p[0],qty,qty*p[4],v[3],`now()`,p[1]]
    details = "#{qty} × #{p[1]} · #{v[3]}"
    @tab = 8
  elsif g == 10
    v << `now()`
  end
  if @item
    @item.replace([id]+v)
  else
    @data[g] << [id]+v
  end
  save("#{TABS[g]} · #{details}")
end

def dispatch(action)
  cmd,key = action.split(':')
  id = key.to_i
  case cmd
  when 'tab','account'
    `dialog.close()`
    @tab = cmd == 'account' ? 12 : id
    render
  when 'new' then editor(id,0)
  when 'edit' then editor(@tab == 5 ? 4 : @tab,id)
  when 'close' then `dialog.close()`
  when 'qr'
    popup(name(2,id),%Q(<div class="qr">#{`unitCode(#{id})`}<br>RF-UNIDADE-#{id}</div>))
  when 'pay','cancel'
    o = find(8,id)
    return unless o[4] == 'Pendente'
    prompt = cmd == 'pay' ? "Confirmar recebimento de #{cash(o[3])}?" : 'Cancelar pedido e devolver itens ao estoque?'
    return unless `confirm(#{prompt})`
    find(4,o[1])[5] += o[2] if cmd == 'cancel'
    o[4] = cmd == 'pay' ? 'Pago' : 'Cancelado'
    save("Pedido #{id} · #{o[4]}")
  end
end

render
