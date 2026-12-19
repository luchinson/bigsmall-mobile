window.Drupal={settings:{}};
window.Drupal.settings.mdd = {
  'respmenu_show' : false,
  'navtop' : 0,
  'scrolled' : 0,
};

(function($, settings){

  $(document).ready(function(){
      var maskOptions = {
          mask: '+{7}(000)000-00-00'
      };
      var elements_mask = document.querySelectorAll('.phone-mask');
      for (var i = 0; i < elements_mask.length; i++) {
          
      }
      $('#block-views-flex-slider-block-1 .view-content').slick({
        dots: true,
        arrows: false,
        infinite: true,
        speed: 500,
        fade: true,
        cssEase: 'linear',
        autoplay: true,
        autoplaySpeed: 4000,
      });
      $('.node-product-view.view-mode-anons_dop').each(function(){
        var discount = $(this).find('.field-name-field-discount .field-item');
        var price = $(this).find('.field-name-commerce-price .field-item').text().length;
        if(discount.length>0 && price!=0){
          $(this).find('.field-name-field-discount').append('<div class="price_label_discount">Всего за</div>');
        }
      });
      $(".nav_btn.left").click(function(){
        var sl = $(".wrapper_navcatalog .navigation .menu.nav").scrollLeft();
        $(".wrapper_navcatalog .navigation .menu.nav").scrollLeft(sl - 50);
      });
      $(".nav_btn.right").click(function(){
        var sl = $(".wrapper_navcatalog .navigation .menu.nav").scrollLeft();
        $(".wrapper_navcatalog .navigation .menu.nav").scrollLeft(sl + 50);
      });
      var i=1;
      $('#block-views-partitionscatalog-block-1 .views-row').each(function(){
          if(i<7){
            $(this).addClass('active');
          }
          i=i+1;
        });
      $('#block-views-partitionscatalog-block-1 .view-footer .btn-primary').click(function(){
        var i=1;
        var lng = $('#block-views-partitionscatalog-block-1 .views-row').length;
        var lng2 = $('#block-views-partitionscatalog-block-1 .views-row.active').length;
        lng2 = lng2+2;
        if(lng2 > lng){
              $('#block-views-partitionscatalog-block-1 .view-footer').hide();
        }
        $('#block-views-partitionscatalog-block-1 .views-row').each(function(){
         
          if(!$(this).hasClass('active')){
            if(i<3){
              $(this).addClass('active')
            }
            i=i+1;
          }
        });
        return false;
      });
      var widthDoc = $( window ).width();
      if(widthDoc < 992){
        $('.wrapper_navigation .navigation .menu.nav>li').each(function(){
          
          if($(this).hasClass('menu-katalog')){
            
            $(this).remove(); 
          }
          else{
            var el_class = $(this).attr('class');
            var li_html = $(this).html();
            $('.cart_block').append('<div class="mob_nav '+ el_class +'">'+li_html+'</div>');
            //console.log(li_html);
          }
        });
        $('.facet-ingridients .block-title').click(function(){
          $(this).parent().find('.content').slideToggle('fast');
        });
      }
      $(document).on("click",".node-product-view.view-mode-anons_dop .attribute-widgets > .form-item-attributes-field-size > .control-label",function() {
            $(this).parent().find('.form-radios').slideToggle('fast');
      });
      $('.node-product-view.view-mode-anons_dop .field-name-field-description').each(function(){
        var heightDesc = $(this).height();
        if(heightDesc>150){
          $(this).addClass('heightmax');
          $(this).after('<div class="desc-link"><a href="#">Показать полностью</a></div>');
        }
      });
      $('.desc-link a').click(function(){
        $(this).parents('.views-row').find('.field-name-field-description').removeClass('heightmax');
        $(this).parent().remove();
        return false;
      });
      $('.search-btn-js').click(function(){
        $('#block-search-form').toggleClass('active');
        $(this).toggleClass('active');
      });
      $(document).mouseup( function(e){ // событие клика по веб-документу
        var div = $( ".search-btn-js, #block-search-form" ); // тут указываем ID элемента
        if ( !div.is(e.target) // если клик был не по нашему блоку
            && div.has(e.target).length === 0 ) { // и не по его дочерним элементам
          div.removeClass('active'); // скрываем его
        }
      });
      $('.custom_search form').submit(function(){
        var val = $(this).find('.form-control').val();
        $('#block-search-form .form-control').val(val);
        $('#block-search-form form').trigger('submit');
        return false;
      });
  });




}(window.jQuery, window.Drupal.settings.mdd));


function onSlideLoad(){
  jQuery('#ajaxloader').fadeOut();
}