const NotFoundPage = () => {
  return (
    <div className='w-full px-4 py-20 mx-auto text-center min-[1280px]:max-w-[1280px]'>
      <div className='font-extrabold leading-none text-gray-200 mb-9 text-[120px] min-[1280px]:text-[220px]'>404</div>
      <h1 className='font-extrabold text-[32px] min-[1280px]:text-[38px] text-center'>You have found a secret place.</h1>
      <p className='text-gray-500 text-lg text-center max-w-[500px] mx-auto mt-6 mb-9'>
        Unfortunately, this is only a 404 page. You may have mistyped the address, or the page has been moved to another URL.
      </p>
    </div>
  );
};

export default NotFoundPage;
